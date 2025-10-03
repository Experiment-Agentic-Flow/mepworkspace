using liveCount_e2e.Helper;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Remote;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit.Abstractions;
using Xunit;
using MEP.automation.core.SauceLabs;

// This needs to be uncommented when running locally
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

    // **RESOURCE ACQUISITION HOOK (Order=1, Ghost Lock Fix)**
    // This hook executes first to acquire the license, enabling parallel queueing.
    [BeforeScenario(Order = 1)]
    public static void SetupLoginResource(
        ScenarioContext scenarioContext,
        ISpecFlowOutputHelper specFlowOutputHelper)
    {
      // Instantiates the DisposableLoginResource, which acquires the license (with 4-hour wait/retry).
      var loginResource = new DisposableLoginResource(scenarioContext, specFlowOutputHelper);

      // Registers the resource. This crucial line guarantees the license is released upon thread termination (Ghost Lock Fix).
      scenarioContext.ScenarioContainer.RegisterInstanceAs(loginResource);
    }

    // **MAIN EXECUTION HOOK (Implicitly Order=10000)**
    // This hook retrieves the acquired license ID and starts the specific WebDriver session.
    [BeforeScenario()]
    public static void BeforeScenarioRun
(
    FeatureContext featureContext,
    ScenarioContext scenarioContext,
    WebDriverManager webDriverManager,
    ITestOutputHelper outputHelper
)
    {
      // Variables must be defined once at the top of the method for correct scope
      string scenarioRegionIndustry = null;
      string sessionId = Guid.NewGuid().ToString(); // Generate session ID for tracking

      // Determine execution type once
      string executionType = ConfigurationHelper.GetExecutionType();

      // 1. FINAL, SAFE RETRIEVAL: Retrieves the login ID stored by the Order=1 hook.
      if (executionType.Equals("remote"))
      {
        // Retrieve the ID stored by the Order=1 hook (using the Session ID as a key)
        if (scenarioContext.ContainsKey("ScenarioRegionIndustry"))
        {
          scenarioRegionIndustry = scenarioContext.Get<string>("ScenarioRegionIndustry");
        }
      }
      else
      {
        // Local execution path does NOT use the acquisition hook, so we default here.
        scenarioRegionIndustry = ParallelLoginManager.GetLocalLoginId();
      }

      // Final check: Aborts if the resource acquisition failed (e.g., 4-hour timeout).
      if (string.IsNullOrEmpty(scenarioRegionIndustry))
      {
        throw new Exception("FATAL ERROR: Failed to acquire a valid login ID.");
      }

      outputHelper.WriteLine($"Starting WebDriver for: {featureContext.FeatureInfo.Title} with user: {scenarioRegionIndustry}");

      // 2. SAFETY CHECK (Existing Enum Validation)
      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
      }

      // 3. START DRIVER (Submits the job request to Sauce Labs)
      if (executionType.Equals("remote"))
      {
        webDriverManager.StartWebDriverSauceLabs(scenarioRegionIndustry);
      }
      else if (executionType.Equals("local"))
      {
        webDriverManager.StartLocalLiveCountWebDriver(scenarioRegionIndustry);
      }

      // 4. Login Decision and Helper Instantiation (Must be done after the driver has started)

      // Declare helpers for scope
      ProjectsPage projectsPage;
      WaitHelper waitHelper;
      Spinners spinners;

      if (executionType.Equals("remote"))
      {
        // Always instantiate helpers and attempt login for remote
        projectsPage = new ProjectsPage(webDriverManager);
        waitHelper = new WaitHelper(webDriverManager);
        spinners = new Spinners(webDriverManager);

        // Execute the login sequence to pass credentials to the new browser session
        Login(featureContext, scenarioContext, webDriverManager, outputHelper, scenarioRegionIndustry, projectsPage, waitHelper, spinners);
      }
      else // This runs for local execution only
      {
        // Local execution is sequential and should always start from a known login state.
        // Instantiate helpers once for the local block
        projectsPage = new ProjectsPage(webDriverManager); 
        waitHelper = new WaitHelper(webDriverManager);   
        spinners = new Spinners(webDriverManager);       

        // Execute the login sequence to pass credentials to the browser.
        Login(featureContext, scenarioContext, webDriverManager, outputHelper, scenarioRegionIndustry, projectsPage, waitHelper, spinners);
      }
    }

      #endregion BeforeScenario

      #region AfterScenario

      [AfterScenario(Order = 1)] 
    public void AfterScenarioActions(WebDriverManager webDriverManager)
    {
      CloseOtherTabs();
      // Reports final job status to Sauce Labs dashboard.
      if (webDriverManager.WebDriver is RemoteWebDriver remoteDriver)
      {
        bool isTestPassed = _scenarioContext.TestError == null;

        // Secure the JSE execution
        var jsExecutor = (IJavaScriptExecutor)remoteDriver;

        // This execution should be safe as the driver is guaranteed to be a RemoteWebDriver instance
        jsExecutor.ExecuteScript($"sauce:job-result={(isTestPassed ? "passed" : "failed")}");
      }

      // DeleteAllJobs(); 
      // DeleteAllProjects();

      // Releases the thread-local driver. CRITICAL for making the thread available for reuse.
      webDriverManager.ReleaseLiveCountWebDrivers();
    }

    [AfterScenario(Order = 2)] // Runs after AfterScenarioActions (Order 1) closes the WebDriver
    public void ReleaseLicenseManually()
    {
      string executionType = ConfigurationHelper.GetExecutionType();

      // Check if we are running remote and if the key *might* exist.
      if (executionType.Equals("remote"))
      {
        // 1. Declare the output variable outside the try block
        string sessionId;

        // Use a simple Try block around the unstable context access
        try
        {
         
          // This is the safest way to pull data from a volatile ScenarioContext.
          if (this._scenarioContext.TryGetValue("UniqueSessionId", out sessionId))
          {
            // 2. Release the license (Only proceeds if retrieval succeeded)
            ParallelLoginManager.ReleaseLoginFromSession(sessionId);
            this._specFlowOutputHelper.WriteLine($"[FINAL RELEASE] License {sessionId} returned to pool.");

            // Optional: Clear the key immediately upon success
            this._scenarioContext.Remove("UniqueSessionId");
          }
          // If TryGetValue fails (key not found or context destroyed), it silently exits the 'if' block.
        }
        catch (Exception ex)
        {
          // IMPORTANT: Catch any unexpected runtime error during teardown and log it.
          this._specFlowOutputHelper.WriteLine($"GHOST LOCK FAILURE: Unhandled error during release: {ex.Message}");
        }
      }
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
  }
}
