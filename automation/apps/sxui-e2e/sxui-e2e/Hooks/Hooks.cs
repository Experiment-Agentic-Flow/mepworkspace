using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.project.Pages;
using OpenQA.Selenium;
using System;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit;
using Xunit.Abstractions;

[assembly: CollectionBehavior(MaxParallelThreads = 1)]
namespace sxui_e2e.Hooks
{
  [Binding]
  public class Hooks
  {
    private WebDriverManager _webDriverManager;
    private ISpecFlowOutputHelper _specFlowOutputHelper;
    private ScenarioContext _scenarioContext;    
    public Hooks(ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper)
    {
      _scenarioContext = scenarioContext;
      _specFlowOutputHelper = specFlowOutputHelper;
    }

    public enum User
    {
      ProjectOwner,
      ProjectOwner2
    }

    [AfterStep()]
    public void MakeScrenshotAfterStep(WebDriverManager webDriverManager)
    {      
      if (_scenarioContext.StepContext.Status.ToString() != "OK")
      {
        string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);        
        var location = Path.ChangeExtension(scenarioTitle, "png");        
        Screenshot ss = ((ITakesScreenshot)webDriverManager.WebDriver).GetScreenshot();
        ss.SaveAsFile(location);
        _specFlowOutputHelper.AddAttachment(location);
        _specFlowOutputHelper.WriteLine("The Step status = " + _scenarioContext.StepContext.Status);
      }
      _specFlowOutputHelper.WriteLine("The Step status = " + _scenarioContext.StepContext.Status);
      _specFlowOutputHelper.WriteLine("The Title = " + _scenarioContext.ScenarioInfo.Title);
    }

    [BeforeScenario()]
    public static void BeforeScenarioRun(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager,
      ITestOutputHelper outputHelper)
    {
      var scenarioUser = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      if (!Enum.GetValues(typeof(User)).Cast<User>().Any(ri => ri.ToString() == scenarioUser))
      {
        throw new Exception($"The specified user is invalid: {scenarioUser}");
      }
      else
      {
        outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title} ");
        webDriverManager.StartWebDriver(scenarioUser);
        var _projectsPage = new ProjectsPage(webDriverManager);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioUser))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioUser);
          new LoginHelper(webDriverManager).LoginToSite(
          login.UserName,
          login.Password);
          _projectsPage.WaitUntilCreateButtonVisible();
          webDriverManager.SetDriverLoggedIn(scenarioUser);
        }
        else
        {
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
          _projectsPage.WaitUntilCreateButtonVisible();
        }
      }

      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects")
      {
        var _projectsPage = new ProjectsPage(webDriverManager);
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        waitHelper.WaitUntilUrlContains("projects");
        _projectsPage.WaitUntilCreateButtonVisible();
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterScenario]
    public void OnError(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;

      if (_scenarioContext.TestError != null)
      {
        string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
        var location = Path.ChangeExtension(scenarioTitle, "png");        
        Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
        ss.SaveAsFile(location);
        _specFlowOutputHelper.AddAttachment(location);
        _specFlowOutputHelper.WriteLine("An error was encountered: " + _scenarioContext.TestError.Message);
        _specFlowOutputHelper.WriteLine("Error was of type: " + _scenarioContext.TestError.GetType().Name);
      }      
    }      

    [AfterTestRun]
    public static void AfterTestRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
