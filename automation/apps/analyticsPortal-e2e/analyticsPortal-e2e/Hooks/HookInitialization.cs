using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Hooks
{
  [Binding]
  public sealed class HookInitialization
  {
    public HookInitialization()
    {
    }

    public enum RegionIndustry
    {
      Contractor,
      InternalUser,
      Manufacturer,
      ManufacturerBasic
    }

    [BeforeScenario()]
    public static void BeforeScenarioRun(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager,
      ITestOutputHelper outputHelper)
    {
      var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();


      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified role is invalid: { scenarioRegionIndustry }");
      }
      else
      {
        outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title} ");
        webDriverManager.StartWebDriver(scenarioRegionIndustry);
        webDriverManager.WebDriver.Manage().Window.Size = new System.Drawing.Size(1280, 825);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {scenarioContext.ScenarioInfo.Title} ");
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
          new Helper.CALoginHelper(webDriverManager, outputHelper).StartByClickingSigninButton();
          new LoginHelper(webDriverManager).LoginToSite(
            login.UserName,
            login.Password);
          new Helper.CALoginHelper(webDriverManager, outputHelper).WaitForLoginToFinish();
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else
        {
          outputHelper.WriteLine($"User already logged in, starting this test : {scenarioContext.ScenarioInfo.Title} ");
          if(featureContext.FeatureInfo.Title == "Visit Each CA Page")
          {
            outputHelper.WriteLine(" >>> For this test - start at Default page");
            new Helper.ModusNavHelper(webDriverManager, outputHelper).NavigateToDefaultPage(scenarioRegionIndustry);
          }

        }
      }

      outputHelper.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterTestRun]
    public static void AfterMain(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();

    }

  }
}
