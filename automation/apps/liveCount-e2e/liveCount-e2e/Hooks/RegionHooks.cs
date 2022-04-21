using MEP.automation.authentication.Helper;
using MEP.automation.core.Configuration;
using MEP.automation.core;
using System;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit.Abstractions;
using OpenQA.Selenium;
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
      var scenrioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenrioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: { scenrioRegionIndustry }");
      }
      else
      {
        outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title} ");
        webDriverManager.StartWebDriver(featureContext.FeatureInfo.Title, scenrioRegionIndustry);

        if (!webDriverManager.IsWebDriverLoggedin(featureContext.FeatureInfo.Title, scenrioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");

          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenrioRegionIndustry);
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          new LoginHelper(webDriverManager).LoginToSite(
          login.UserName,
          login.Password);

          webDriverManager.SetDriverLoggedIn(featureContext.FeatureInfo.Title, scenrioRegionIndustry);
          waitHelper.WaitUntilUrlContains("jobs", Times.MINUTE);
        }
        else
        {
          ActionsHelper actionsHelper = new ActionsHelper(webDriverManager);
          actionsHelper.Click(webDriverManager.WebDriver.FindElement(By.CssSelector("#goToHomeLink")));
        }
      }

      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs")
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        waitHelper.WaitUntilUrlContains("jobs", Times.MINUTE);
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterFeature]
    public static void AfterFeatureRun(FeatureContext featureContext, WebDriverManager webDriverContext)
    {
      Console.WriteLine("Finishing Feature" + featureContext.FeatureInfo.Title);
      webDriverContext.ReleaseWebDrivers(featureContext.FeatureInfo.Title);
    }
  }
}
