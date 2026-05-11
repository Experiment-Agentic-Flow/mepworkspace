using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text.RegularExpressions;
using System.Threading;
using Xunit;

namespace liveCount_e2e.Pages.LiveCountStudio
{
  public class LiveCountStudioPage : BasePageModel
  {
    public LiveCountStudioPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byLiveCountIframe = By.CssSelector("iframe[src*='dev-portal.mepdevelopment.com/home/login2']");
    private By _byCreateJobButton = By.XPath("//button[text()='Create job']");

    private By _fileInputLocator = By.CssSelector("input[type=file]");
    private By _byUploadDrawingInputField = By.CssSelector("input[type=file]");
    private IWebElement UploadDrawingInputField => WebDriver.FindElement(_byUploadDrawingInputField);

    public void SwitchToLiveCountIframe()
    {
      var wait = new WebDriverWait(WebDriver, TimeSpan.FromSeconds(60));
      var iframe = wait.Until(ExpectedConditions.ElementExists(_byLiveCountIframe));
      WebDriver.SwitchTo().Frame(iframe);
    }

    public void SwitchToLCStudioControlPanel() => WebDriver.SwitchTo().DefaultContent();

    public void WaitForCreateJobButton() => WaitHelper.WaitUntilElementIsVisible(_byCreateJobButton);

    public void WaitForPageToBeReady()
    {
      var wait = new WebDriverWait(WebDriver, TimeSpan.FromSeconds(30));
      wait.Until(driver => ((IJavaScriptExecutor)driver)
          .ExecuteScript("return document.readyState").Equals("complete"));
    }

    public void WaitForCreateJobButtonToBeClickable()
    {
      var wait = new WebDriverWait(WebDriver, TimeSpan.FromSeconds(30));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byCreateJobButton));
    }

    public void CreateJobWithSignalRRetry(string jobName)
    {
      var alertWait = new WebDriverWait(WebDriver, TimeSpan.FromSeconds(1.5));
      var timeout = TimeSpan.FromSeconds(30);
      var stopwatch = System.Diagnostics.Stopwatch.StartNew();

      while (stopwatch.Elapsed < timeout)
      {
        ActionsHelper.Click(_byCreateJobButton);

        try
        {
          alertWait.Until(ExpectedConditions.AlertIsPresent());
          IAlert firstAlert = WebDriver.SwitchTo().Alert();

          if (firstAlert.Text.Contains("SignalR"))
          {
            firstAlert.Accept();
            continue;
          }

          firstAlert.SendKeys(jobName);
          firstAlert.Accept();

          try
          {
            alertWait.Until(ExpectedConditions.AlertIsPresent());
            IAlert secondAlert = WebDriver.SwitchTo().Alert();

            if (secondAlert.Text.Contains("SignalR"))
            {
              secondAlert.Accept();
              continue;
            }
          }
          catch (WebDriverTimeoutException)
          {
            return;
          }
        }
        catch (Exception)
        {
        }
      }

      throw new Exception($"SignalR never connected. Failed to create the job after {timeout.TotalSeconds} seconds of retrying.");
    }

    public void WaitForFileInputSelectorToExist() => WaitHelper.WaitUntilElementExists(_fileInputLocator);

    public void UploadDrawingsLcStudio(IEnumerable<(string fileName, FileExtension fileExtension)> drawings)
    {
      var paths = drawings.Select(drawing =>
      {
        var currentPath = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
        var s = Path.DirectorySeparatorChar;
        var drawingPath = $"{currentPath}{s}DrawingFiles{s}{drawing.fileName}.{drawing.fileExtension.ToString().ToLower()}";
        return drawingPath;
      });
      var finalPath = string.Join("\n", paths);

      UploadDrawingInputField.SendKeys(finalPath);
    }

    public void InjectSignalRConsoleListener()
    {
      ((IJavaScriptExecutor)WebDriver).ExecuteScript(@"
          window.lcLogs = [];
          const pushLog = (d) => { if(typeof d === 'string' && d.includes('updateTakeoffData')) window.lcLogs.push(d); };

          const oWS = WebSocket.prototype.send;
          WebSocket.prototype.send = function(d) { pushLog(d); oWS.apply(this, arguments); };

          const oFetch = window.fetch;
          window.fetch = async function() { if(arguments[1]) pushLog(arguments[1].body); return oFetch.apply(this, arguments); };

          const oLog = console.log, oDbg = console.debug;
          const trapLog = (orig, args) => { try { pushLog(JSON.stringify(Array.from(args))); } catch(e){} orig.apply(console, args); };
          console.log = function() { trapLog(oLog, arguments); };
          console.debug = function() { trapLog(oDbg, arguments); };
      ");
    }

    public void ClearBrowserConsole() =>
        ((IJavaScriptExecutor)WebDriver).ExecuteScript("console.clear(); window.lcLogs = [];");


    public void VerifySignalRUpdateTakeoffDataMessage(
      double expectedArea,
      double expectedLength,
      int expectedPointCount,
      int expectedSegmentCount,
      string expectedUom,
      int measurementIndex = 0)
    {
      string payload = null;
      var js = (IJavaScriptExecutor)WebDriver;

      for (int i = 0; i < 20 && payload == null; i++, Thread.Sleep(500))
      {
        payload = js.ExecuteScript("return window.lcLogs?.length ? window.lcLogs[window.lcLogs.length - 1] : null;") as string;
      }

      Assert.True(payload != null, "SignalR message never hit the interceptor after 10 seconds!");

      Assert.Equal(expectedArea, ExtractNum(payload, "area", measurementIndex));
      Assert.Equal(expectedLength, ExtractNum(payload, "length", measurementIndex));
      Assert.Equal(expectedPointCount, (int)ExtractNum(payload, "pointCount", measurementIndex));
      Assert.Equal(expectedSegmentCount, (int)ExtractNum(payload, "segmentCount", measurementIndex));
      Assert.Equal(expectedUom, ExtractStr(payload, "uom", measurementIndex));
      Assert.False(string.IsNullOrWhiteSpace(ExtractStr(payload, "measurementId", measurementIndex)));
    }

    private double ExtractNum(string log, string key, int index = 0)
    {
      var matches = Regex.Matches(log, $@"(?i){key}[^:]*:\s*([0-9.]+)");
      Assert.True(matches.Count > index, $"Missing number '{key}' at index {index}. Payload: \n{log}");
      return double.Parse(matches[index].Groups[1].Value);
    }

    private string ExtractStr(string log, string key, int index = 0)
    {
      var matches = Regex.Matches(log, $@"(?i){key}[^:]*:\s*\\*[""']([^""'\\]+)");
      Assert.True(matches.Count > index, $"Missing string '{key}' at index {index}. Payload: \n{log}");
      return matches[index].Groups[1].Value;
    }
  }
}
