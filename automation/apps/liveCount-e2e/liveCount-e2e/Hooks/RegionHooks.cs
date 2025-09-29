using liveCount_e2e.Helper;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using OpenQA.Selenium;
using OpenQA.Selenium.Remote;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit;
using Xunit.Abstractions;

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
    private Dictionary<Thread, WebDriverManager> WebDriveManagerDictionary = new Dictionary<Thread, WebDriverManager>();

    public RegionHooks
      (
     ScenarioContext scenarioContext,
     ISpecFlowOutputHelper specFlowOutputHelper,
     WebDriverManager webDriverManager,
     ProjectHelper projectHelper,
     Spinners spinners,
     JobsHelper jobsHelper
     )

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

    // new dictionary
    //[BeforeScenario()]
    //public static void BeforeScenarioRun
    // (
    // FeatureContext featureContext,
    // ScenarioContext scenarioContext,
    // WebDriverManager webDriverManager,
    // ITestOutputHelper outputHelper
    // )
    //{
    //  const string defaultRegionIndustry = "LcSelenium";
    //  var scenarioRegionIndustry = scenarioContext.GetRegionIndustry() ?? defaultRegionIndustry;

    //  // Checks to see if you have passed in valid credentials for login
    //  if (!Enum.GetValues(typeof(RegionIndustry))
    //   .Cast<RegionIndustry>()
    //   .Any(ri => ri.ToString() == scenarioRegionIndustry))
    //  {
    //    throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
    //  }
    //  outputHelper.WriteLine($"Starting WebDriver for: {featureContext.FeatureInfo.Title}");

    //  string filePath = "SauceLabs/SauceLabsSettings.json";
    //  string jsonContent = File.ReadAllText(filePath);
    //  ConfigRoot config = JsonConvert.DeserializeObject<ConfigRoot>(jsonContent);
    //  string executionType = config.RunSettings.ExecutionType;

    //  //WebDriverManager webDriverManager = new WebDriverManager();

    //  if (executionType.Equals("remote"))
    //  {
    //    webDriverManager.StartWebDriverSauceLabs(scenarioRegionIndustry);
    //  }
    //  else if (executionType.Equals("local"))
    //  {
    //    webDriverManager.StartLocalLiveCountWebDriver(scenarioRegionIndustry);
    //  }

    //  var projectsPage = new ProjectsPage(webDriverManager);
    //  var waitHelper = new WaitHelper(webDriverManager);
    //  var spinners = new Spinners(webDriverManager);

    //  // IF you are not logged in, then login
    //  // this works 9.26
    //  //if (executionType.Equals("remote") || !webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
    //  //{
    //  //  Login(featureContext, scenarioContext, webDriverManager, outputHelper, scenarioRegionIndustry, projectsPage, waitHelper, spinners);
    //  //}
    //  //else
    //  //{
    //  //  WaitForLandingPage(scenarioContext, projectsPage, waitHelper, spinners);
    //  //}
    //  if (executionType.Equals("remote") && webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
    //  {
    //    // Only skip login if running remote AND already logged in
    //    WaitForLandingPage(scenarioContext, projectsPage, waitHelper, spinners);
    //  }
    //  else // This runs for ALL local tests, and ALL remote tests that need a login
    //  {
    //    Login(featureContext, scenarioContext, webDriverManager, outputHelper, scenarioRegionIndustry, projectsPage, waitHelper, spinners);
    //  }
    //  Console.WriteLine($"Starting Scenario: {scenarioContext.ScenarioInfo.Title}");
    //}

    [BeforeScenario()]
    public static void BeforeScenarioRun
        (
         FeatureContext featureContext,
         ScenarioContext scenarioContext,
         WebDriverManager webDriverManager,
         ITestOutputHelper outputHelper
        )
    {
      // 1. UNIFIED START: Acquire login (if remote) and start the driver
      // This method handles the 'remote' vs 'local' decision and thread-local storage of the driver and login ID.
      webDriverManager.StartSessionAndAcquireLogin(scenarioContext, outputHelper);

      // 2. Retrieve the now-determined login ID from the WebDriverManager's thread-safe storage
      // This guarantees we use the correct unique ID for the session.
      string scenarioRegionIndustry = webDriverManager.CurrentThreadLoginId;

      outputHelper.WriteLine($"Starting WebDriver for: {featureContext.FeatureInfo.Title} with user: {scenarioRegionIndustry}");

      // The rest of the setup logic must now use the webDriverManager instance directly
      // since we removed it from the constructor (or risk premature driver access).
      var projectsPage = new ProjectsPage(webDriverManager);
      var waitHelper = new WaitHelper(webDriverManager);
      var spinners = new Spinners(webDriverManager);

      // Fetch execution type (assuming ConfigurationHelper.GetExecutionType() works here)
      string executionType = ConfigurationHelper.GetExecutionType();

      // Check if the determined login is valid (Safety Check)
      if (!Enum.GetValues(typeof(RegionIndustry))
          .Cast<RegionIndustry>()
          .Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
      }

      // 3. Login Decision (Uses the acquired ID)
      if (executionType.Equals("remote") && webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
      {
        // Only skip login if running remote AND already logged in
        WaitForLandingPage(scenarioContext, projectsPage, waitHelper, spinners);
      }
      else // This runs for ALL local tests, and ALL remote tests that need a login
      {
        // Ensure your Login() method uses the determined scenarioRegionIndustry
        Login(featureContext, scenarioContext, webDriverManager, outputHelper, scenarioRegionIndustry, projectsPage, waitHelper, spinners);
      }

      Console.WriteLine($"Starting Scenario: {scenarioContext.ScenarioInfo.Title}");
    }


    #endregion BeforeScenario

    #region AfterScenario

    //[AfterScenario]
    //public void AfterScenarioActions(WebDriverManager webDriverManager)
    //{
    //  CloseOtherTabs();
    //  if (_scenarioContext.TestError is Exception error)
    //  {
    //    CreateScreenshot();
    //    _specFlowOutputHelper.WriteLine($"SCENARIO TEST ERROR:\n{error}");
    //  }

    //  if (webDriverManager.WebDriver is RemoteWebDriver)
    //  {
    //    bool isTestPassed = _scenarioContext.TestError == null;
    //    var jsExecutor = (IJavaScriptExecutor)webDriverManager.WebDriver;
    //    jsExecutor.ExecuteScript($"sauce:job-result={(isTestPassed ? "passed" : "failed")}");
    //  }

    //  // DeleteAllJobs(); -- This will be re-enabled once the existing jobs are deleted. Currently there are way too many jobs to delete which is causing the tests to fail.
    //  DeleteAllProjects();
    //  webDriverManager.ReleaseLiveCountWebDrivers();
    //}

    [AfterScenario(Order = 1)] // Run existing cleanup first
    public void AfterScenarioActions(WebDriverManager webDriverManager)
    {
      CloseOtherTabs();
      if (_scenarioContext.TestError is Exception error)
      {
        CreateScreenshot();
        _specFlowOutputHelper.WriteLine($"SCENARIO TEST ERROR:\n{error}");
      }

      if (webDriverManager.WebDriver is RemoteWebDriver)
      {
        bool isTestPassed = _scenarioContext.TestError == null;
        var jsExecutor = (IJavaScriptExecutor)webDriverManager.WebDriver;
        jsExecutor.ExecuteScript($"sauce:job-result={(isTestPassed ? "passed" : "failed")}");
      }

      // DeleteAllJobs(); 
      DeleteAllProjects();

      // Release the driver instance
      webDriverManager.ReleaseLiveCountWebDrivers();
    }

    // *** NEW HOOK: Release the unique login after all cleanup ***
    [AfterScenario(Order = 2)]
    public void ReleaseUniqueLogin()
    {
      string executionType = ConfigurationHelper.GetExecutionType();

      // Only release the login if a unique one was acquired for remote execution
      if (executionType.Equals("remote"))
      {
        // Check if the unique session ID was registered in the ScenarioContainer
        if (_scenarioContext.ScenarioContainer.IsRegistered<string>("UniqueSessionId"))
        {
          string sessionId = _scenarioContext.ScenarioContainer.Resolve<string>("UniqueSessionId");
          ParallelLoginManager.ReleaseLoginFromSession(sessionId);
          _specFlowOutputHelper.WriteLine($"[PARALLEL] Released unique login for session: {sessionId}");
        }
      }
      // No action needed for local runs
    }

    #endregion AfterScenario

    private static void Login
   (
   FeatureContext featureContext,
   ScenarioContext scenarioContext,
   WebDriverManager webDriverManager,
   ITestOutputHelper outputHelper,
   string scenarioRegionIndustry,
   ProjectsPage _projectsPage,
   WaitHelper _waitHelper,
   Spinners _spinners
   )
    {
      outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
      var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
      // Perform the login
      var loginHelper = new LoginHelper(webDriverManager);
      loginHelper.LoginToSite(login.UserName, login.Password);
      // Wait for the landing page to load
      WaitForLandingPage(scenarioContext, _projectsPage, _waitHelper, _spinners);
      // Set  the WebDriver as logged in
      webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
    }

    private static void WaitForLandingPage
     (
    ScenarioContext _scenarioContext,
    ProjectsPage _projectsPage,
    WaitHelper _waitHelper,
    Spinners _spinners
     )
    {
      // Wait until the URL contains the 'all-jobs' path.
      _waitHelper.WaitUntilUrlContains("all-jobs");
      // Ensure that the spinners are not visible before continuing
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _spinners.WaitForBackgroundSpinnerToBeInvisible();

      // Only perform this if the 'LcProjects' tag is present

      if (_scenarioContext.ScenarioInfo.Tags.Contains("LcProjects"))
      {
        // This ensures that the system only goes to the Projects page if it's explicitly required by the scenario tag
        _projectsPage.ClickProjectsLink();
        _projectsPage.WaitUntilCreateButtonVisible();
      }
    }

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

    private void CreateScreenshot()

    {
      try

      {
        var fileNameBuilder = new StringBuilder();

        string scenarioTitle = _scenarioContext.ScenarioInfo.Title

         .Replace(' ', '_')

         .Replace("/", string.Empty);

        fileNameBuilder.Append(scenarioTitle);

        fileNameBuilder.Append('_');

        var scenarioArguments = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>()

         .Select(argument => argument.Value?.ToString())

         .Where(text => !string.IsNullOrWhiteSpace(text))

         .Select(text => text.Replace(" ", string.Empty).Replace("/", string.Empty));

        fileNameBuilder.AppendJoin('_', scenarioArguments);

        fileNameBuilder.Append(".png");

        var fileName = fileNameBuilder.ToString();

        Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();

        ss.SaveAsFile(fileName);

        _specFlowOutputHelper.AddAttachment(fileName);
      }
      catch (Exception e)

      {
        _specFlowOutputHelper.WriteLine($"AFTER SCENARIO ERROR: Failed to create screenshot:\n{e}");
      }
    }

    private void DeleteAllJobs()

    {
      try

      {
        _jobsHelper.DeleteAllJobs();
      }
      catch (Exception e)

      {
        _specFlowOutputHelper.WriteLine($"AFTER SCENARIO ERROR: Failed to delete all jobs:\n{e}");
      }
    }

    private void DeleteAllProjects()

    {
      try

      {
        _projectHelper.DeleteAllProjects();
      }
      catch (Exception e)

      {
        _specFlowOutputHelper.WriteLine($"AFTER SCENARIO ERROR: Failed to delete all projects:\n{e}");
      }
    }
  }
}
