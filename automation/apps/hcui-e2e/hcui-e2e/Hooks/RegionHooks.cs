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

namespace hcui_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    public RegionHooks()
    {
    }
    public enum RegionIndustry
    {
      CAElec,
      CAMech,
      CHElec,
      CHMech,
      UKElec,
      UKMech,
      USElec,
      USMech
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
        webDriverManager.StartWebDriver(scenrioRegionIndustry);

        if (!webDriverManager.IsWebDriverLoggedin(scenrioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");

          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenrioRegionIndustry);
          new LoginHelper(webDriverManager).LoginToSite(
          login.UserName,
          login.Password);

          webDriverManager.SetDriverLoggedIn(scenrioRegionIndustry);
        }
        else
        {
          ActionsHelper actionsHelper = new ActionsHelper(webDriverManager);
          actionsHelper.Click(webDriverManager.WebDriver.FindElement(By.CssSelector("#goToHomeLink")));
        }
      }

      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl)
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl);
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterFeature]
    public static void AfterFeatureRun(FeatureContext featureContext, WebDriverManager webDriverManager)
    {

      //WebDriverManager.WebDrivers.ToList().ForEach(webDriver =>
      //{
      //  ActionsHelper actionsHelper = new ActionsHelper(webDriverManager);
      //  Console.WriteLine(webDriver);
      //  actionsHelper.Click(webDriver.Value.FindElement(By.CssSelector("#goToHomeLink")));
      //});



      //Console.WriteLine("Finishing Feature" + featureContext.FeatureInfo.Title);
      //webDriverContext.ReleaseWebDrivers(featureContext.FeatureInfo.Title);
    }

    [AfterTestRun]
    public static void AfterTestRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
