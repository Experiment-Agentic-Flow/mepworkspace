using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using System.Collections;
using System.Linq;
using System.Threading;
using System.Diagnostics.CodeAnalysis;
using TechTalk.SpecFlow;
using Xunit.Abstractions;
using OpenQA.Selenium.Support.UI;
using System;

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

    [BeforeScenario("All")]
    public static void BeforeMain(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      string scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))    // always returns False
      {
        throw new Exception($"The specified regionIndustry is invalid: { scenarioRegionIndustry }");
      }
      else
      {
        output.WriteLine($"ORIG Starting webdriver for Construction Analytics:  {featureContext.FeatureInfo.Title}");
        webDriverManager.StartWebDriver(scenarioRegionIndustry);
        webDriverManager.WebDriver.Manage().Window.Size = new System.Drawing.Size(1280, 750);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))              // if User is not logged in, this logs User in
        {
          output.WriteLine($"ORIG Logging in webdriver for 'featureContext.FeatureInfo.Title'");
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
          new Helper.CALoginHelper(webDriverManager, output).StartByClickingSigninButton();
          new LoginHelper(webDriverManager).LoginToSite(
              login.UserName,
              login.Password
              );

          new Helper.CALoginHelper(webDriverManager, output).WaitForLoginToFinish();
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else                                                                            // if User already logged in, this re-uses the browser window
        {
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/home");
          new Pages.UICommonPage(webDriverManager).MenuBtnClickableWait();
        }
      }

      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/home")  // if already logged in, puts browser window back to HOME page
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/home");
        new Pages.UICommonPage(webDriverManager).MenuBtnClickableWait();
      }
      output.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [BeforeScenario("Logintest")]
    public static void BeforeAux(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))    // always returns False
      {
        throw new Exception($"The specified regionIndustry is invalid: { scenarioRegionIndustry }");
      }
      else
      {
        output.WriteLine($"LOGINTEST: Starting webdriver for Construction Analytics:  {featureContext.FeatureInfo.Title}, role= {scenarioRegionIndustry}" );
        webDriverManager.StartWebDriver(scenarioRegionIndustry);
        webDriverManager.WebDriver.Manage().Window.Size = new System.Drawing.Size(1280, 800);

        if (webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))              // if User is logged in, this logs User out
        {
          new CALoginHelper(webDriverManager, output).WaitForLoginToFinish();
          new UICommonPage(webDriverManager).ClickLogoutButton();
        }
      }

      output.WriteLine("LOGINTEST: Starting Logintest Scenario: " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterTestRun]
    public static void AfterScenario(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();

    }
  }
}
