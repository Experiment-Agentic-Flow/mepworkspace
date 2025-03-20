using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using analyticsPortal_e2e.Pages.Reports;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using OpenQA.Selenium;
using System;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit;
using Xunit.Abstractions;

[assembly: CollectionBehavior(DisableTestParallelization = true)]
namespace analyticsPortal_e2e.Hooks
{
  [Binding]
  public sealed class HookInitialization
  {
    static int seq;
    public HookInitialization()
    {
      seq = 0;
    }

    public enum RegionIndustry
    {
      Contractor,
      InternalUser,
      Manufacturer,
      ManufacturerBasic
    }

    [BeforeScenario()]
    public static void BeforeScenarioRun(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager,
      ITestOutputHelper outputHelper)
    {
      var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified role is invalid: { scenarioRegionIndustry }");
      }
      else
      {
        seq = seq + 1;
        scenarioContext.Add("Sequence", seq);             // variable for Test sequence number is available to TEST being executed
        outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title}, base URL= " + ConfigurationHelper.EnvironmentConfiguration.BaseUrl);
        outputHelper.WriteLine(" -- Sequence= " + seq + ", current time= " + GetTimeStamp(DateTime.Now));
        webDriverManager.StartWebDriver(scenarioRegionIndustry, 1280, 825);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {scenarioContext.ScenarioInfo.Title} ");
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
          new Helper.CALoginHelper(webDriverManager).StartByClickingSigninButton();
          new LoginHelper(webDriverManager).LoginToSite(
            login.UserName,
            login.Password);
          new Helper.CALoginHelper(webDriverManager).WaitForLoginToFinish();
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else
        {
          outputHelper.WriteLine($"User already logged in, starting this test : {scenarioContext.ScenarioInfo.Title} ");
          if(featureContext.FeatureInfo.Title == "Visit Each CA Page")
          {
            outputHelper.WriteLine(" ~~~ For this test - start at Default page");
            new CANavHelper(webDriverManager, scenarioContext, outputHelper).NavigateToDefaultPage(scenarioRegionIndustry);
          }
        }
      }
      outputHelper.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterStep()]
    public static void MakeScreenshotAfterStep(ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, WebDriverManager webDriverManager)
    {
      if (scenarioContext.StepContext.Status.ToString() != "OK")
      {
        new ReportFiltersAndDataPage(webDriverManager).SwitchToParentFrame();
        string scenarioTitle = scenarioContext.ScenarioInfo.Title;
        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
        var fileName = Path.ChangeExtension(scenarioTitle, "png");
        ((ITakesScreenshot)webDriverManager.WebDriver).GetScreenshot().SaveAsFile(fileName);
        specFlowOutputHelper.AddAttachment(fileName);
      }
      specFlowOutputHelper.WriteLine("Step Status: " + scenarioContext.StepContext.Status);
      specFlowOutputHelper.WriteLine("Step Description: " + scenarioContext.ScenarioInfo.Description);
    }

    [AfterScenario]
    public static void OnError(ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, WebDriverManager webDriverManager)
    {
      int sequenceCount = scenarioContext.ScenarioInfo.Arguments.Count;
      scenarioContext.ScenarioInfo.Arguments.Add("sequenceCount", 1);
      specFlowOutputHelper.WriteLine(" AfterScenario[] - ScenarioContext.ScenarioInfo.Arguments.Count = " + sequenceCount.ToString());
      if (scenarioContext.TestError == null)
      {
        return;
      }
      string scenarioTitle = scenarioContext.ScenarioInfo.Title;
      scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
      var fileName = Path.ChangeExtension(scenarioTitle, "png");
      ((ITakesScreenshot)webDriverManager.WebDriver).GetScreenshot().SaveAsFile(fileName);
      specFlowOutputHelper.AddAttachment(fileName);
      specFlowOutputHelper.WriteLine("An error was encountered: " + scenarioContext.TestError.Message);
      specFlowOutputHelper.WriteLine("Error was of type: " + scenarioContext.TestError.GetType().Name);
      new UICommonPage(webDriverManager).PressEscKey();                 // in Error condition: closes any modals remaining open
      if (webDriverManager.WebDriver.Url.Contains("error")) new CALoginHelper(webDriverManager, specFlowOutputHelper).ErrorRecoveryRefreshPage();
    }

    [AfterTestRun]
    public static void AfterMain(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }

    public static string GetTimeStamp(DateTime value)
    {
      return value.ToString("yyyyMMdd HH:mm:ss.ffff");
    }
  }
}
