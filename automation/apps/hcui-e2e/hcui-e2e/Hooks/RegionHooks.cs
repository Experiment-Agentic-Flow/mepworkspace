using hcui_e2e.Helpers.AssemblyBuilder;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Pages.Estimates;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit;
using Xunit.Abstractions;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace hcui_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private CommonHelper _commonHelper;
    private FavoritesHelper _favoritesHelper;
    private FeatureContext _featureContext;
    private ISpecFlowOutputHelper _specFlowOutputHelper;
    private ITestOutputHelper _outputHelper;
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private ScenarioContext _scenarioContext;
    private static WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public RegionHooks(AssemblyBuilderHelper assemblyBuilderHelper, FeatureContext featureContext, ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, ITestOutputHelper outputHelper,
      WebDriverManager webDriverManager, CommonHelper commonHelper, FavoritesHelper favoritesHelper)
    {
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _featureContext = featureContext;
      _outputHelper = outputHelper;
      _scenarioContext = scenarioContext;
      _specFlowOutputHelper = specFlowOutputHelper;
      _webDriverManager = webDriverManager;
      _commonHelper = commonHelper;
      _favoritesHelper = favoritesHelper;
    }

    public enum RegionIndustry
    {
      CAElec,
      CAMech,
      CHElec,
      CHMech,
      UKElec,
      UKMech,
      USElec,
      USMech,
      SXUSElec,
      SXUKElec,
      USPro
    }

    [BeforeScenario()]
    public static void BeforeScenarioRun(
    FeatureContext featureContext,
    ScenarioContext scenarioContext,
    WebDriverManager webDriverManager,
    ITestOutputHelper outputHelper,
    ISpecFlowOutputHelper specFlowOutputHelper = null)
    {
      try
      {
        var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

        if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
        {
          throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
        }

        outputHelper.WriteLine($"[BeforeScenarioRun] Preparing WebDriver for: {scenarioRegionIndustry}");

        if (IsWebDriverDisposed(webDriverManager))
        {
          outputHelper.WriteLine("[BeforeScenarioRun] WebDriver is null or disposed. Starting a new WebDriver instance.");
          webDriverManager.StartWebDriver(scenarioRegionIndustry);
        }

        var _estimatesPage = new EstimatesPage(webDriverManager);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title}");
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
          new LoginHelper(webDriverManager).LoginToSite(login.UserName, login.Password);
          _estimatesPage.WaitUntilCreateEstimateButtonVisible();
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else
        {
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/all-estimates");
          _estimatesPage.WaitUntilCreateEstimateButtonVisible();
        }

        if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/all-estimates")
        {
          _estimatesPage = new EstimatesPage(webDriverManager);
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/all-estimates");
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          waitHelper.WaitUntilUrlContains("all-estimates");
          _estimatesPage.WaitUntilCreateEstimateButtonVisible();
        }

        Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
      }
      catch (Exception ex)
      {
        outputHelper.WriteLine($"[BeforeScenarioRun] Exception: {ex}");
        outputHelper?.WriteLine($"[BeforeScenarioRun] Exception: {ex}");
        throw;
      }
    }

    private static bool IsWebDriverDisposed(WebDriverManager webDriverManager)
    {
      try
      {
        // If WebDriver is null, consider it disposed
        if (webDriverManager?.WebDriver == null)
          return true;

        // Try a harmless operation
        var url = webDriverManager.WebDriver.Url;
        return false;
      }
      catch (ObjectDisposedException)
      {
        return true;
      }
      catch (WebDriverException ex) when (ex.Message.Contains("The HTTP request to the remote WebDriver server") || ex.Message.Contains("no such session"))
      {
        return true;
      }
      catch
      {
        // Any other exception may indicate a broken driver
        return true;
      }
    }

    [AfterScenario]
    public void OnError()
    {
      if (_scenarioContext.TestError != null)
      {
        string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
        var fileName = Path.ChangeExtension(scenarioTitle, "png");
        Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
        ss.SaveAsFile(fileName);
        _specFlowOutputHelper.AddAttachment(fileName);
        _specFlowOutputHelper.WriteLine("An error was encountered: " + _scenarioContext.TestError.Message);
        _specFlowOutputHelper.WriteLine("Error was of type: " + _scenarioContext.TestError.GetType().Name);
      }
    }

    [AfterScenario]
    public void CloseExtraBrowserWindowsOnError()
    {
      try
      {
        var driver = _webDriverManager.WebDriver;
        if (driver == null)
          return;

        var windowHandles = driver.WindowHandles.ToList();
        if (windowHandles.Count > 1)
        {
          // Close all but the first window
          for (int i = windowHandles.Count - 1; i >= 1; i--)
          {
            try
            {
              driver.SwitchTo().Window(windowHandles[i]);
              driver.Close();
            }
            catch (Exception ex)
            {
              _specFlowOutputHelper?.WriteLine($"Failed to close window {windowHandles[i]}: {ex.Message}");
            }
          }
          // Switch back to the first window if it still exists
          try
          {
            driver.SwitchTo().Window(windowHandles[0]);
          }
          catch (Exception ex)
          {
            _specFlowOutputHelper?.WriteLine($"Failed to switch to main window: {ex.Message}");
          }
        }
      }
      catch (Exception ex)
      {
        _specFlowOutputHelper?.WriteLine($"Exception in CloseExtraBrowserWindowsOnError: {ex.Message}");
      }
    }

    [AfterScenario]
    public void Cleanup()
    {
      var scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      var myContent = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().ElementAtOrDefault(1).Value?.ToString();

      if (scenarioRegionIndustry == "USPro" && myContent != "Item Library-Trade Service")
      {
        _assemblyBuilderHelper.HandleCloseModalIfVisible();
        _commonHelper.CommonStepsAfterTakeoffAssemblyLibrary();
        _commonHelper.SelectMenuFromMyContent("Favorites Lists");
        _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
        _commonHelper.SelectMenuFromMyContent("Item Library");
        _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      }
      if (scenarioRegionIndustry == "USPro" && myContent == "Item Library-Trade Service")
      {
        _commonHelper.CommonStepsAfterTakeoffAssemblyLibrary();
        _commonHelper.SelectMenuFromMyContent("Item Library-Trade Service");
        _commonHelper.CommonStepsAfterTakeoffItemLibraryTradeService();
      }
    }

    [AfterScenario]
    public void CleanupItemLibraryTradeService()
    {
      var myContent = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().ElementAtOrDefault(1).Value?.ToString();
      var typeOfItem = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().ElementAtOrDefault(2).Value?.ToString();

      if (myContent == "Item Library-Trade Service" && typeOfItem == "Trade Service")
      {
        _commonHelper.SelectMenuFromMyContent("Item Library-Trade Service");
        _commonHelper.CommonStepsAfterTakeoffItemLibraryTradeService();
      }
      if (myContent == "Item Library-Trade Service" && typeOfItem == "Trimble Assembly")
      {
        _commonHelper.SelectMenuFromMyContent("Item Library-Trade Service");
        _commonHelper.CommonStepsAfterTakeoffTrimbleAssembly();
      }
    }

    //[AfterTestRun]
    //public static void AfterTestRun(WebDriverManager webDriverManager)
    //{
    //  webDriverManager.ReleaseWebDrivers();
    //}

    [AfterFeature]
    public static void AfterFeatureRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
      //   Only force kill in CI/CD environments : Only force kill if any chrome/chromedriver processes remain
      var isCiCd = Environment.GetEnvironmentVariable("CICD");
      if (string.Equals(isCiCd, "true", StringComparison.OrdinalIgnoreCase))
      {
        bool chromeStillRunning = System.Diagnostics.Process.GetProcessesByName("chrome").Any();
        bool chromeDriverStillRunning = System.Diagnostics.Process.GetProcessesByName("chromedriver").Any();

        if (chromeStillRunning || chromeDriverStillRunning)
        {
          ForceKillChromeProcessesStatic();
        }
      }
    }

    public static void ForceKillChromeProcessesStatic()
    {
      try
      {
        var chromeProcesses = System.Diagnostics.Process.GetProcessesByName("chrome");
        var chromeDriverProcesses = System.Diagnostics.Process.GetProcessesByName("chromedriver");

        Console.WriteLine($"[ForceKill] Found {chromeProcesses.Length} chrome process(es) and {chromeDriverProcesses.Length} chromedriver process(es) to check.");

        foreach (var proc in chromeProcesses)
        {
          try
          {
            Console.WriteLine($"[ForceKill] Attempting to kill chrome process: PID={proc.Id}, StartTime={proc.StartTime}, MainWindowTitle='{proc.MainWindowTitle}'");
            proc.Kill(true);
            Console.WriteLine($"[ForceKill] Successfully killed chrome process: PID={proc.Id}");
          }
          catch (Exception ex)
          {
            Console.WriteLine($"[ForceKill][Error] Failed to kill chrome process: PID={proc.Id}, Error={ex.Message}");
          }
        }

        foreach (var proc in chromeDriverProcesses)
        {
          try
          {
            Console.WriteLine($"[ForceKill] Attempting to kill chromedriver process: PID={proc.Id}, StartTime={proc.StartTime}");
            proc.Kill(true);
            Console.WriteLine($"[ForceKill] Successfully killed chromedriver process: PID={proc.Id}");
          }
          catch (Exception ex)
          {
            Console.WriteLine($"[ForceKill][Error] Failed to kill chromedriver process: PID={proc.Id}, Error={ex.Message}");
          }
        }

        // Wait a moment for processes to exit
        System.Threading.Thread.Sleep(1000);

        // Check and log remaining processes after kill attempts
        var chromeProcessesAfter = System.Diagnostics.Process.GetProcessesByName("chrome");
        var chromeDriverProcessesAfter = System.Diagnostics.Process.GetProcessesByName("chromedriver");
        Console.WriteLine($"[ForceKill] Chrome processes after cleanup: {chromeProcessesAfter.Length}");
        Console.WriteLine($"[ForceKill] ChromeDriver processes after cleanup: {chromeDriverProcessesAfter.Length}");

        if (chromeProcessesAfter.Length > 0 || chromeDriverProcessesAfter.Length > 0)
        {
          Console.WriteLine($"[ForceKill][Warning] Some Chrome or ChromeDriver processes are still running after cleanup!");
          if (chromeProcessesAfter.Length > 0)
          {
            var pids = chromeProcessesAfter.Select(p => p.Id).ToArray();
            Console.WriteLine($"[ForceKill][Warning] Remaining Chrome process PIDs: {string.Join(", ", pids)}");
          }
          if (chromeDriverProcessesAfter.Length > 0)
          {
            var pids = chromeDriverProcessesAfter.Select(p => p.Id).ToArray();
            Console.WriteLine($"[ForceKill][Warning] Remaining ChromeDriver process PIDs: {string.Join(", ", pids)}");
          }
        }
        else
        {
          Console.WriteLine($"[ForceKill] All Chrome and ChromeDriver processes have been successfully terminated.");
        }
      }
      catch (Exception ex)
      {
        Console.WriteLine($"[ForceKill][Critical] Exception during force kill: {ex}");
      }
    }
  }
}
