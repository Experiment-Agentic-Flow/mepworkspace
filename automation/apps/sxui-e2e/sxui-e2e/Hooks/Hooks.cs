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

[assembly: CollectionBehavior(DisableTestParallelization = true)]
namespace sxui_e2e.Hooks
{
  [Binding]
  public class Hooks
  {
    private FeatureContext _featureContext;
    private ISpecFlowOutputHelper _specFlowOutputHelper;
    private ITestOutputHelper _outputHelper;
    private ProjectsPage _projectsPage;
    private ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;
    private static WebDriverManager _webDriverManager;
    public Hooks(FeatureContext featureContext, ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, ITestOutputHelper outputHelper, WebDriverManager webDriverManager)
    {
      _featureContext = featureContext;
      _outputHelper = outputHelper;      
      _scenarioContext = scenarioContext;
      _specFlowOutputHelper = specFlowOutputHelper;    
      _webDriverManager = webDriverManager;      
    }

    public enum User
    {
      ProjectOwner
    }

    [AfterStep()]
    public void MakeScrenshotAfterStep()
    {      
      if (_scenarioContext.StepContext.Status.ToString() != "OK")
      {
        string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);        
        var fileName = Path.ChangeExtension(scenarioTitle, "png");        
        Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
        ss.SaveAsFile(fileName);
        _specFlowOutputHelper.AddAttachment(fileName);
      }
      _specFlowOutputHelper.WriteLine("The Step status = " + _scenarioContext.StepContext.Status);
      _specFlowOutputHelper.WriteLine("The Title = " + _scenarioContext.ScenarioInfo.Title);
    }

    [BeforeScenario()]
    public void BeforeScenarioRun()
    {
      var scenarioUser = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      if (!Enum.GetValues(typeof(User)).Cast<User>().Any(ri => ri.ToString() == scenarioUser))
      {
        throw new Exception($"The specified user is invalid: {scenarioUser}");
      }
      else
      {
        _outputHelper.WriteLine($"Starting webdriver for : {_featureContext.FeatureInfo.Title}, base URL= " + ConfigurationHelper.EnvironmentConfiguration.BaseUrl);
        _outputHelper.WriteLine(" -- Current time= " + GetTimestamp(DateTime.Now));
        _webDriverManager.StartWebDriver(scenarioUser);
        _waitHelper = new WaitHelper(_webDriverManager);
        _projectsPage = new ProjectsPage(_webDriverManager);
        if (!_webDriverManager.IsWebDriverLoggedin(scenarioUser))
        {
          _outputHelper.WriteLine($"Logging in webdriver for : {_featureContext.FeatureInfo.Title} ");
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioUser);
          new LoginHelper(_webDriverManager).LoginToSite(
          login.UserName,
          login.Password);
          _projectsPage.WaitUntilCreateButtonVisible();
          _webDriverManager.SetDriverLoggedIn(scenarioUser);
        }
        else
        {          
          _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
          _projectsPage.WaitUntilCreateButtonVisible();
        }
      }

      if (_webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");        
        _waitHelper.WaitUntilUrlContains("projects");
        _projectsPage.WaitUntilCreateButtonVisible();
      }
      Console.WriteLine("Starting Scenario " + _scenarioContext.ScenarioInfo.Title);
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

    [AfterTestRun]
    public static void AfterTestRun()
    {
      _webDriverManager.ReleaseWebDrivers();
    }

    public string GetTimestamp(DateTime value)
    {
      return value.ToString("yyyyMMdd HH:mm:ss.ffff");
    }
  }
}
