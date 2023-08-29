using liveCount_e2e.Pages.Jobs;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Pages;
using OpenQA.Selenium;
using System;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit.Abstractions;

namespace liveCount_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    private static WebDriverManager _webDriverManager;
    private FeatureContext _featureContext;
    private ITestOutputHelper _outputHelper;
    private ScenarioContext _scenarioContext;
    private ISpecFlowOutputHelper _specFlowOutputHelper;

    public RegionHooks(FeatureContext featureContext, ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper,
                       ITestOutputHelper outputHelper, WebDriverManager webDriverManager)
    {
      _featureContext = featureContext;
      _outputHelper = outputHelper;
      _scenarioContext = scenarioContext;
      _specFlowOutputHelper = specFlowOutputHelper;
      _webDriverManager = webDriverManager;
    }

    public enum RegionIndustry
    {
      LcSelenium,
      LcPerformance,
      LcQaDaniel,
      LcQaRyan,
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
    public static void BeforeScenarioRun(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager,
      ITestOutputHelper outputHelper)
    {
      var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      // Checks to see if you have passed in valid credentials for login
      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
      }
      // Valid login then continue
      else
      {
        outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title} ");
        webDriverManager.StartWebDriver(scenarioRegionIndustry);

        var _jobsPage = new JobsPage(webDriverManager);
        var _projectsPage = new ProjectsPage(webDriverManager);

        // IF you are not logged in, then login
        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");

          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);

          new LoginHelper(webDriverManager).LoginToSite(login.UserName, login.Password);

          // If you are logged in as a projects user, wait for projects to be visible
          if (scenarioRegionIndustry == "LcSeleniumProject")
          {
            _projectsPage.WaitUntilCreateButtonVisible();
          }
          // if you are not a projects user, wait for jobs
          else
          {
            _jobsPage.IsCreateJobButtonDisplayed();
          }

          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        // You are already logged and next test is using same instance of Chrome > Sets up next test to be on proper landing page
        else
        {
          // landing page for next text execution set to Projects page
          if (scenarioRegionIndustry == "LcSeleniumProject")
          {
            webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
            _projectsPage.WaitUntilCreateButtonVisible();
          }
          // landing page for next text execution set to Jobs page
          else
          {
            webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
            _jobsPage.IsCreateJobButtonDisplayed();
          }
        }
      }

      // Safety Net : in case something goes wrong, you will be set to the proper landing page
      if (scenarioRegionIndustry == "LcSeleniumProject")
      {
        var _projectsPage = new ProjectsPage(webDriverManager);
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
        _projectsPage.WaitUntilCreateButtonVisible();
      }
      else
      {
        var _jobsPage = new JobsPage(webDriverManager);
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
        _jobsPage.IsCreateJobButtonDisplayed();
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterScenario]
    public void AfterScenarioActions()
    {
      if (_scenarioContext.ScenarioInfo.Tags.Contains("secondaryDrawingWindow"))
      {
        var _secondaryDrawingWindowHelper = new SecondaryDrawingWindowHelper(_webDriverManager);
        _secondaryDrawingWindowHelper.CloseOpenSecondaryDrawingTabs();
      }

      OnError();
    }

    private void OnError()
    {
      if (_scenarioContext.TestError != null)
      {
        string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
        string imperialOrMetricValue = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().LastOrDefault().Value.ToString();
        scenarioTitle = scenarioTitle + imperialOrMetricValue;
        scenarioTitle = scenarioTitle.Replace(" ", string.Empty);
        scenarioTitle = scenarioTitle.Replace("/", string.Empty);
        var fileName = Path.ChangeExtension(scenarioTitle, "png");
        Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
        ss.SaveAsFile(fileName);
        _specFlowOutputHelper.AddAttachment(fileName);
        _specFlowOutputHelper.WriteLine("An error was encountered: " + _scenarioContext.TestError.Message);
        _specFlowOutputHelper.WriteLine("Error was of type: " + _scenarioContext.TestError.GetType().Name);
      }
    }
  }
}


