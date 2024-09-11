using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Pages;
using MEP.automation.project.Helper;
using OpenQA.Selenium;
using System;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit.Abstractions;
using System.Text;
using Xunit;

[assembly: CollectionBehavior(DisableTestParallelization = true)]
namespace liveCount_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    private readonly ProjectHelper _projectHelper;
    private readonly ScenarioContext _scenarioContext;
    private readonly ISpecFlowOutputHelper _specFlowOutputHelper;
    private readonly WebDriverManager _webDriverManager;

    public RegionHooks
      (
      ScenarioContext scenarioContext,
      ISpecFlowOutputHelper specFlowOutputHelper,
      WebDriverManager webDriverManager,
      ProjectHelper projectHelper
      )
    {
      _scenarioContext = scenarioContext;
      _specFlowOutputHelper = specFlowOutputHelper;
      _webDriverManager = webDriverManager;
      _projectHelper = projectHelper;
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

    //[AfterScenario]
    //public static void AfterScenarioRun(WebDriverManager webDriverManager)
    //{
    //    webDriverManager.ReleaseWebDrivers();
    ////}

    [BeforeScenario()]
    public static void BeforeScenarioRun
      (
      FeatureContext featureContext,
      ScenarioContext scenarioContext,
      WebDriverManager webDriverManager,
      ITestOutputHelper outputHelper
      )
    {
      const string defaultRegionIndustry = "LcSelenium";
      var scenarioRegionIndustry = scenarioContext.GetRegionIndustry() ?? defaultRegionIndustry;

      // Checks to see if you have passed in valid credentials for login
      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
      }

      outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title} ");
      webDriverManager.StartWebDriver(scenarioRegionIndustry);

      var _projectsPage = new ProjectsPage(webDriverManager);
      var _waitHelper = new WaitHelper(webDriverManager);

      // IF you are not logged in, then login
      if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
      {
        Login(featureContext, scenarioContext, webDriverManager, outputHelper, scenarioRegionIndustry, _projectsPage, _waitHelper);
      }
      // You are already logged and next test is using same instance of Chrome > Sets up next test to be on proper landing page
      else
      {
        GoToLandingPage(webDriverManager);
        WaitForLandingPage(scenarioContext, _projectsPage, _waitHelper);
      }

      // Safety Net : in case something goes wrong, you will be set to the proper landing page
      GoToLandingPage(webDriverManager);
      WaitForLandingPage(scenarioContext, _projectsPage, _waitHelper);

      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterScenario]
    public void AfterScenarioActions(WebDriverManager webDriverManager)
    {
      CloseOtherTabs();

      if (_scenarioContext.TestError is Exception error)
      {
        CreateScreenshot();
        _specFlowOutputHelper.WriteLine($"SCENARIO TEST ERROR:\n{error}");
      }

      DeleteAllProjects();
      webDriverManager.ReleaseWebDrivers();
    }

    private static void GoToLandingPage(WebDriverManager webDriverManager)
    {
      webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
    }

    private static void Login(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager, ITestOutputHelper outputHelper, string scenarioRegionIndustry, ProjectsPage _projectsPage, WaitHelper _waitHelper)
    {
      outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");

      var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);

      new LoginHelper(webDriverManager).LoginToSite(login.UserName, login.Password);

      WaitForLandingPage(scenarioContext, _projectsPage, _waitHelper);

      webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
    }

    private static void WaitForLandingPage(ScenarioContext scenarioContext, ProjectsPage _projectsPage, WaitHelper _waitHelper)
    {
      // landing page for next text execution set to Projects page
      if (scenarioContext.ScenarioInfo.Tags.Contains("LcProjects"))
      {
        _projectsPage.WaitUntilCreateButtonVisible();
      }
      // landing page for next text execution set to Projects page then Jobs page
      else
      {
        _projectsPage.IsClickJobsWithoutProjectsVisible();
        _projectsPage.ClickJobsWithoutProjectsLink();
        _waitHelper.WaitUntilUrlContains("jobs");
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
