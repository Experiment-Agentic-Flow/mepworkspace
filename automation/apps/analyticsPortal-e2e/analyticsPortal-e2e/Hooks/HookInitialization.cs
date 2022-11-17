using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using System;
using System.Collections;
using System.Diagnostics.CodeAnalysis;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Hooks
{
  [ExcludeFromCodeCoverage]
  [Binding]
  public sealed class HookInitialization
  {
    public HookInitialization()
    {
    }

    public enum RegionIndustry
    {
      Contractor,
      Internal,
      Manufacturer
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
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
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
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/home");

        }
      }

      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterTestRun]
    public static void AfterMain(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();

    }

  }
}
