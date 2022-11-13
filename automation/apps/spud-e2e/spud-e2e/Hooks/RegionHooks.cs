using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.project.Pages;
using OpenQA.Selenium;
using System;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit.Abstractions;

namespace spud_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    private FeatureContext _featureContext;    
    private ITestOutputHelper _outputHelper;
    private ProjectsPage _projectsPage;
    private ScenarioContext _scenarioContext;
    private ISpecFlowOutputHelper _specFlowOutputHelper;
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
      DesktopUser
    }

    [BeforeScenario()]
    public void BeforeScenarioRun()
    {
      var scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: { scenarioRegionIndustry }");
      }
      else
      {
        _outputHelper.WriteLine($"Starting webdriver for : {_featureContext.FeatureInfo.Title} ");
        _webDriverManager.StartWebDriver(scenarioRegionIndustry);
        _projectsPage = new ProjectsPage(_webDriverManager);

        if (!_webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          _outputHelper.WriteLine($"Logging in webdriver for : {_featureContext.FeatureInfo.Title} ");
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.First(login => login.RegionIndustryId == scenarioRegionIndustry);
          new LoginHelper(_webDriverManager).LoginToSite(login.UserName, login.Password);

          string url = ConfigurationHelper.EnvironmentConfiguration.BaseUrl;
          foreach (UrlQueryParam queryParam in login.AdditionalUrlQueryParams)
          {
            // Pass in the license id
            url += $"?{queryParam.Name}={queryParam.Value}";
          }
          // This call is required because the UI is expecting the licenseId to be passed in the url
          _webDriverManager.WebDriver.Navigate().GoToUrl(url);
          _projectsPage.WaitUntilCreateButtonVisible();
          _webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else
        {
          _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl);
          _projectsPage.WaitUntilCreateButtonVisible();
        }
      }
      Console.WriteLine("Starting Scenario " + _scenarioContext.ScenarioInfo.Title);
    }

    [AfterStep()]
    public void MakeScreenshotAfterStep()
    {
      if (_scenarioContext.StepContext.Status.ToString() != "OK")
      {
        string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
        var fileName = Path.ChangeExtension(scenarioTitle, "png");
        ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot().SaveAsFile(fileName);
        _specFlowOutputHelper.AddAttachment(fileName);
      }
      _specFlowOutputHelper.WriteLine("Step Status: " + _scenarioContext.StepContext.Status);
      _specFlowOutputHelper.WriteLine("Step Title: " + _scenarioContext.ScenarioInfo.Title);
    }

    [AfterScenario]
    public void OnError()
    {
      if (_scenarioContext.TestError == null)
      {
        return;
      }
      string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
      scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
      var fileName = Path.ChangeExtension(scenarioTitle, "png");
      ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot().SaveAsFile(fileName);
      _specFlowOutputHelper.AddAttachment(fileName);
      _specFlowOutputHelper.WriteLine("An error was encountered: " + _scenarioContext.TestError.Message);
      _specFlowOutputHelper.WriteLine("Error was of type: " + _scenarioContext.TestError.GetType().Name);      
    }

    [AfterTestRun]
    public static void AfterTestRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
