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
using Xunit;
using Xunit.Abstractions;

[assembly: CollectionBehavior(DisableTestParallelization = true)]
namespace spud_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    public RegionHooks()
    {
    }

    public enum RegionIndustry
    {      
      DesktopUser
    }

    [BeforeScenario()]
    public static void BeforeScenarioRun(FeatureContext featureContext, ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, ITestOutputHelper outputHelper, WebDriverManager webDriverManager)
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
        var projectsPage = new ProjectsPage(webDriverManager);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.First(login => login.RegionIndustryId == scenarioRegionIndustry);
          new LoginHelper(webDriverManager).LoginToSite(login.UserName, login.Password);

          string url = ConfigurationHelper.EnvironmentConfiguration.BaseUrl;
          foreach (UrlQueryParam queryParam in login.AdditionalUrlQueryParams)
          {
            // Pass in the license id
            url += $"?{queryParam.Name}={queryParam.Value}";
          }
          // This call is required because the UI is expecting the licenseId to be passed in the url
          webDriverManager.WebDriver.Navigate().GoToUrl(url);
          projectsPage.WaitUntilCreateButtonVisible();
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else
        {
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl);
          projectsPage.WaitUntilCreateButtonVisible();
        }
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterStep()]
    public static void MakeScreenshotAfterStep(ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, WebDriverManager webDriverManager)
    {
      if (scenarioContext.StepContext.Status.ToString() != "OK")
      {
        string scenarioTitle = scenarioContext.ScenarioInfo.Title;
        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
        var fileName = Path.ChangeExtension(scenarioTitle, "png");
        ((ITakesScreenshot)webDriverManager.WebDriver).GetScreenshot().SaveAsFile(fileName);
        specFlowOutputHelper.AddAttachment(fileName);
      }
      specFlowOutputHelper.WriteLine("Step Status: " + scenarioContext.StepContext.Status);
      specFlowOutputHelper.WriteLine("Step Title: " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterScenario]
    public static void OnError(ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, WebDriverManager webDriverManager)
    {
      if (scenarioContext.TestError == null)
      {
        return;
      }
      string scenarioTitle = scenarioContext.ScenarioInfo.Title;
      scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
      var fileName = Path.ChangeExtension(scenarioTitle, "png");
      ((ITakesScreenshot)webDriverManager.WebDriver).GetScreenshot().SaveAsFile(fileName);
      specFlowOutputHelper.AddAttachment(fileName);
      specFlowOutputHelper.WriteLine("An error was encountered: " + scenarioContext.TestError.Message);
      specFlowOutputHelper.WriteLine("Error was of type: " + scenarioContext.TestError.GetType().Name);      
    }

    [AfterTestRun]
    public static void AfterTestRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
