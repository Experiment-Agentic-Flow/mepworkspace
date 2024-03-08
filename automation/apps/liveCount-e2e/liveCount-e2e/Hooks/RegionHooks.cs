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

namespace liveCount_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    private readonly ScenarioContext _scenarioContext;
    private readonly ISpecFlowOutputHelper _specFlowOutputHelper;
    private readonly WebDriverManager _webDriverManager;
    private readonly ProjectHelper _projectHelper;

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

    [AfterTestRun]
    public static void AfterTestRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }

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

      var _jobsPage = new JobsPage(webDriverManager);
      var _projectsPage = new ProjectsPage(webDriverManager);
      var _waitHelper = new WaitHelper(webDriverManager);

      // IF you are not logged in, then login
      if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
      {
        outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");

        var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);

        new LoginHelper(webDriverManager).LoginToSite(login.UserName, login.Password);

        // If test is tagged for projects, wait for projects to be visible
        if (scenarioContext.ScenarioInfo.Tags.Contains("LcProjects"))
        {
          _projectsPage.WaitUntilCreateButtonVisible();
        }
        // If test is NOT tagged for projects, navigate to jobs page
        else
        {
          _projectsPage.IsClickJobsWithoutProjectsVisible();
          _projectsPage.ClickJobsWithoutProjectsLink();
          _waitHelper.WaitUntilUrlContains("jobs");
        }

        webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
      }
      // You are already logged and next test is using same instance of Chrome > Sets up next test to be on proper landing page
      else
      {
        // landing page for next text execution set to Projects page
        if (scenarioContext.ScenarioInfo.Tags.Contains("LcProjects"))
        {
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
          _projectsPage.WaitUntilCreateButtonVisible();
        }
        // landing page for next text execution set to Projects page then Jobs page
        else
        {
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
          _projectsPage.IsClickJobsWithoutProjectsVisible();
          _projectsPage.ClickJobsWithoutProjectsLink();
          _waitHelper.WaitUntilUrlContains("jobs");
        }
      }

      // Safety Net : in case something goes wrong, you will be set to the proper landing page
      if (scenarioContext.ScenarioInfo.Tags.Contains("LcProjects"))
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
        _projectsPage.WaitUntilCreateButtonVisible();
      }
      else
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
        _projectsPage.IsClickJobsWithoutProjectsVisible();
        _projectsPage.ClickJobsWithoutProjectsLink();
        _waitHelper.WaitUntilUrlContains("jobs");
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterScenario]
    public void AfterScenarioActions()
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
        _specFlowOutputHelper.WriteLine("Failed to close secondary drawing tabs after scenario run: " + e.Message);
      }

      if (_scenarioContext.TestError is Exception error)
      {
        CreateScreenshot();
        _specFlowOutputHelper.WriteLine("An error was encountered: " + error.Message);
        _specFlowOutputHelper.WriteLine("Error was of type: " + error.GetType().Name);
      }

      try
      {
        _projectHelper.DeleteAllProjects();
      }
      catch (Exception e)
      {
        _specFlowOutputHelper.WriteLine("Failed to delete all projects after scenario run: " + e.Message);
      }
    }

    private void CreateScreenshot()
    {
      string scenarioTitle = _scenarioContext.ScenarioInfo.Title
        .Replace(' ', '_')
        .Replace("/", string.Empty);
      string imperialOrMetricValue = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().LastOrDefault().Value.ToString()
        .Replace(" ", string.Empty)
        .Replace("/", string.Empty);
      string fileName = $"{scenarioTitle}_{imperialOrMetricValue}.png";

      Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
      ss.SaveAsFile(fileName);
      _specFlowOutputHelper.AddAttachment(fileName);
    }
  }
}
