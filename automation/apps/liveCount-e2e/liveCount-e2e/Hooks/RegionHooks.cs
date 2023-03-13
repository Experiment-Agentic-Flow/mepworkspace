using MEP.automation.authentication.Helper;
using MEP.automation.core.Configuration;
using MEP.automation.core;
using System;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit.Abstractions;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using TechTalk.SpecFlow.Infrastructure;
using OpenQA.Selenium;
using System.IO;
//using MEP.automation.project.Pages;

namespace liveCount_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    private FeatureContext _featureContext;
    private ISpecFlowOutputHelper _specFlowOutputHelper;
    private ITestOutputHelper _outputHelper;
    private ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;
    private static WebDriverManager _webDriverManager;

    public RegionHooks(FeatureContext featureContext, ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, ITestOutputHelper outputHelper, WebDriverManager webDriverManager)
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
      LcQaRyan
    }

    [BeforeScenario()]
    public static void BeforeScenarioRun(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager,
      ITestOutputHelper outputHelper)
    {
      var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: { scenarioRegionIndustry }");
      }
      else
      {
        outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title} ");
        webDriverManager.StartWebDriver(scenarioRegionIndustry);
        //var _jobsPage = new JobsPage(webDriverManager);
        var _projectsPage = new ProjectsPage(webDriverManager);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");

          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          new LoginHelper(webDriverManager).LoginToSite(
          login.UserName,
          login.Password);
          //_jobsPage.IsCreateJobButtonDisplayed();
          //_projectsPage.IsJobsWithoutProjectsLinkDisplayed();
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else
        {
          ActionsHelper actionsHelper = new ActionsHelper(webDriverManager);
          //webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
          //_jobsPage.IsCreateJobButtonDisplayed();
          //_projectsPage.IsJobsWithoutProjectsLinkDisplayed();
        }
      }

      //if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs")
      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects")
      {
        //var _jobsPage = new JobsPage(webDriverManager);
        var _projectsPage = new ProjectsPage(webDriverManager);
        //webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        // waitHelper.WaitUntilUrlContains("jobs", Times.MINUTE);
        //_jobsPage.IsCreateJobButtonDisplayed();
        //_projectsPage.IsJobsWithoutProjectsLinkDisplayed();
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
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

    [AfterFeature]
    public static void AfterFeatureRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
