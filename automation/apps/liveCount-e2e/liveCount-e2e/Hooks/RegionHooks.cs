using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LiveCountStudio;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.SauceLabs;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using System;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit;
using Xunit.Abstractions;

// Uncomment the line below to run local sequential tests
//[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace liveCount_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    private readonly JobsHelper _jobsHelper;
    private readonly ProjectHelper _projectHelper;
    private readonly ScenarioContext _scenarioContext;
    private readonly ISpecFlowOutputHelper _specFlowOutputHelper;
    private readonly Spinners _spinners;
    private readonly WebDriverManager _webDriverManager;

    public RegionHooks(
      ScenarioContext scenarioContext,
      ISpecFlowOutputHelper specFlowOutputHelper,
      WebDriverManager webDriverManager,
      ProjectHelper projectHelper,
      Spinners spinners,
      JobsHelper jobsHelper)
    {
      _scenarioContext = scenarioContext;
      _specFlowOutputHelper = specFlowOutputHelper;
      _webDriverManager = webDriverManager;
      _projectHelper = projectHelper;
      _spinners = spinners;
      _jobsHelper = jobsHelper;
    }

    public enum RegionIndustry
    {
      LcSelenium,
      LcPerformance,
      LcQaDaniel,
      LcQaRyan,
      LcQaPoovin,
      LcQaVenkat,
      LcSeleniumImperial,
      LcSeleniumMetric,
      LcSeleniumProject
    }

    #region BeforeScenario

    [BeforeScenario(Order = 1)]
    public static void SetupLoginResource(
      ScenarioContext scenarioContext,
      ISpecFlowOutputHelper specFlowOutputHelper)
    {
      var loginResource = new DisposableLoginResource(scenarioContext, specFlowOutputHelper);
      scenarioContext.ScenarioContainer.RegisterInstanceAs(loginResource);
    }

    [BeforeScenario()]
    public static void BeforeScenarioRun(
      FeatureContext featureContext,
      ScenarioContext scenarioContext,
      WebDriverManager webDriverManager,
      ITestOutputHelper outputHelper)
    {
      string scenarioRegionIndustry = null;
      string sessionId = Guid.NewGuid().ToString();

      string executionType = SauceLabsExecutionTypeHelper.GetExecutionType();

      // Force LcSelenium user for @ImageComparison tagged scenarios
      if (scenarioContext.ScenarioInfo.Tags.Contains("ImageComparison"))
      {
        scenarioRegionIndustry = RegionIndustry.LcSelenium.ToString();
        outputHelper.WriteLine($"[IMAGE COMPARISON TEST] Using dedicated user: {scenarioRegionIndustry}");
      }
      else if (executionType.Equals("remote"))
      {
        if (scenarioContext.ContainsKey("ScenarioRegionIndustry"))
        {
          scenarioRegionIndustry = scenarioContext.Get<string>("ScenarioRegionIndustry");
        }
      }
      else
      {
        scenarioRegionIndustry = ParallelLoginManager.GetLocalLoginId();
      }

      if (string.IsNullOrEmpty(scenarioRegionIndustry))
      {
        throw new Exception("FATAL ERROR: Failed to acquire a valid login ID.");
      }

      outputHelper.WriteLine($"Starting WebDriver for: {featureContext.FeatureInfo.Title} with user: {scenarioRegionIndustry}");

      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
      }

      // Create LiveCountWebDriverManager and store in ScenarioContext
      // This ensures LoginSteps uses the SAME manager instance
      var liveCountManager = new LiveCountWebDriverManager(webDriverManager, scenarioContext);
      scenarioContext.Set(liveCountManager, "LiveCountWebDriverManager");

      // START DRIVER
      if (executionType.Equals("remote"))
      {
        var sauceLabsManager = new SauceLabsWebDriverManager(scenarioContext);
        sauceLabsManager.StartSauceLabsSession(webDriverManager, scenarioRegionIndustry);
      }
      else if (executionType.Equals("local"))
      {
        liveCountManager.StartLocalLiveCountSession(scenarioRegionIndustry);
      }

      // Create page objects using webDriverManager (it now has the driver set)
      ProjectsPage projectsPage = new ProjectsPage(webDriverManager);
      WaitHelper waitHelper = new WaitHelper(webDriverManager);
      Spinners spinners = new Spinners(webDriverManager);
      LiveCountStudioPage liveCountStudioPage = new LiveCountStudioPage(webDriverManager);
      // Execute login
      LoginOrchestratorHelper.PerformLogin(
        featureContext,
        scenarioContext,
        webDriverManager,
        outputHelper,
        scenarioRegionIndustry,
        projectsPage,
        waitHelper,
        spinners,
        liveCountStudioPage
        );
    }

    #endregion BeforeScenario

    #region AfterScenario

    [AfterScenario(Order = 1)]
    public void AfterScenarioActions(WebDriverManager webDriverManager)
    {
      CloseOtherTabs();

      string executionType = SauceLabsExecutionTypeHelper.GetExecutionType();
      if (executionType.Equals("remote"))
      {
        bool isTestPassed = _scenarioContext.TestError == null;
        string errorMessage = _scenarioContext.TestError?.Message;
        SauceLabsWebDriverManager.ReportResultToSauceLabs(webDriverManager.WebDriver, isTestPassed, errorMessage);
      }

      if (executionType.Equals("remote"))
      {
        if (webDriverManager.WebDriver != null)
        {
          try
          {
            webDriverManager.WebDriver.Quit();
          }
          catch (Exception)
          {
          }
        }
      }
      else
      {
        var liveCountManager = new LiveCountWebDriverManager(webDriverManager, _scenarioContext);
        liveCountManager.ReleaseLiveCountSession();
      }
    }

    [AfterScenario(Order = 2)]
    public void ReleaseLicenseManually()
    {
      string executionType = SauceLabsExecutionTypeHelper.GetExecutionType();

      if (executionType.Equals("remote"))
      {
        string sessionId;
        try
        {
          if (this._scenarioContext.TryGetValue("UniqueSessionId", out sessionId))
          {
            ParallelLoginManager.ReleaseLoginFromSession(sessionId);
            this._specFlowOutputHelper.WriteLine($"[FINAL RELEASE] License {sessionId} returned to pool.");
            this._scenarioContext.Remove("UniqueSessionId");
          }
        }
        catch (Exception ex)
        {
          this._specFlowOutputHelper.WriteLine($"GHOST LOCK FAILURE: Unhandled error during release: {ex.Message}");
        }
      }
    }

    #endregion AfterScenario

    private void CloseOtherTabs()
    {
      try
      {
        if (_scenarioContext.ScenarioInfo.Tags.Contains("secondaryDrawingWindow"))
        {
          var _secondaryDrawingWindowHelper = new SecondaryDrawingWindowHelper(_webDriverManager);
          _secondaryDrawingWindowHelper.CloseOpenSecondaryDrawingTabs();
        }
      }
      catch (Exception e)
      {
        _specFlowOutputHelper.WriteLine($"AFTER SCENARIO ERROR: Failed to close secondary drawing tabs:\n{e}");
      }
    }
  }
}

//private void CreateScreenshot()
//{
//  try
//  {
//    var fileNameBuilder = new StringBuilder();
//    string scenarioTitle = _scenarioContext.ScenarioInfo.Title
//     .Replace(' ', '_')
//     .Replace("/", string.Empty);
//    fileNameBuilder.Append(scenarioTitle);
//    fileNameBuilder.Append('_');
//    var scenarioArguments = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>()
//     .Select(argument => argument.Value?.ToString())
//     .Where(text => !string.IsNullOrWhiteSpace(text))
//     .Select(text => text.Replace(" ", string.Empty).Replace("/", string.Empty));
//    fileNameBuilder.AppendJoin('_', scenarioArguments);
//    fileNameBuilder.Append(".png");
//    var fileName = fileNameBuilder.ToString();
//    Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
//    ss.SaveAsFile(fileName);
//    _specFlowOutputHelper.AddAttachment(fileName);
//  }
//  catch (Exception e)
//  {
//    _specFlowOutputHelper.WriteLine($"AFTER SCENARIO ERROR: Failed to create screenshot:\n{e}");
//  }
//}

//private void DeleteAllJobs()
//{
//  try
//  {
//    _jobsHelper.DeleteAllJobs();
//  }
//  catch (Exception e)
//  {
//    _specFlowOutputHelper.WriteLine($"AFTER SCENARIO ERROR: Failed to delete all jobs:\n{e}");
//  }
//}

//private void DeleteAllProjects()
//{
//  try
//  {
//    _projectHelper.DeleteAllProjects();
//  }
//  catch (Exception e)
//  {
//    _specFlowOutputHelper.WriteLine($"AFTER SCENARIO ERROR: Failed to delete all projects:\n{e}");
//  }
//}
