using analyticsPortal_e2e.Helper;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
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

    [BeforeScenario]
    public static void BeforeScenario(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      output.WriteLine("Starting webdriver for Construction Analytics");
      webDriverManager.StartWebDriver(scenarioRegionIndustry);
      webDriverManager.WebDriver.Manage().Window.Size = new System.Drawing.Size(1280, 800);

      if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
      {
        output.WriteLine($"Logging in webdriver for 'featureContext.FeatureInfo.Title'");
        var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
        new Helper.NavigationHelper(webDriverManager, output).StartByClickingSigninButton();
        new LoginHelper(webDriverManager).LoginToSite(
            login.UserName,
            login.Password
            );

        new Helper.NavigationHelper(webDriverManager, output).page_load_complete();     //wait call, to allow time for page to finish loading after login  
        webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry); 
      }
      else                                                                            // if User already logged in, this re-uses the browser window
      {
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/home");
        waitHelper.WaitUntilUrlContains("home", Times.MINUTE);                         // wait call, to allow time for page to finish loading
      }
      output.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterTestRun]
    public static void AfterScenario(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();

    }
  }
}
