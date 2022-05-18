using MEP.automation.authentication.Helper;
using MEP.automation.core.Configuration;
using MEP.automation.core;
using System;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit.Abstractions;
using OpenQA.Selenium;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helper;
using MEP.automation.core.Values;

namespace liveCount_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    public RegionHooks()
    {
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
        var _jobsPage = new JobsPage(webDriverManager);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");

          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          new LoginHelper(webDriverManager).LoginToSite(
          login.UserName,
          login.Password);
          _jobsPage.IsCreateJobButtonDisplayed();
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
          //waitHelper.WaitUntilUrlContains("jobs", Times.MINUTE);
        }
        else
        {
          ActionsHelper actionsHelper = new ActionsHelper(webDriverManager);
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
          //actionsHelper.Click(webDriverManager.WebDriver.FindElement(By.CssSelector("#goToHomeLink")));
          _jobsPage.IsCreateJobButtonDisplayed();
        }
      }

      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs")
      {
        var _jobsPage = new JobsPage(webDriverManager);
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        waitHelper.WaitUntilUrlContains("jobs", Times.MINUTE);
        _jobsPage.IsCreateJobButtonDisplayed();
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterFeature]
    public static void AfterFeatureRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
