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
      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: { scenarioRegionIndustry }");
      }
      else
      {
        output.WriteLine($"Starting webdriver for Construction Analytics:  {featureContext.FeatureInfo.Title}");
        webDriverManager.StartWebDriver(scenarioRegionIndustry, 1280, 800);
        //webDriverManager.StartWebDriver(scenarioRegionIndustry);
        //webDriverManager.WebDriver.Manage().Window.Size = new System.Drawing.Size(1280, 800);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          output.WriteLine($"Logging in webdriver for 'featureContext.FeatureInfo.Title'");
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
          new Helper.ModusNavHelper(webDriverManager, output).StartByClickingSigninButton();
          new LoginHelper(webDriverManager).LoginToSite(
              login.UserName,
              login.Password
              );

          new Helper.ModusNavHelper(webDriverManager, output).page_load_complete();     //wait call, to allow time for page to finish loading after login  
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else                                                                            // if User already logged in, this re-uses the browser window
        {
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/home");
          waitHelper.WaitUntilUrlContains("home", Times.MINUTE);                         // wait call, to allow time for page to finish loading
        }
      }

      //if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/home")
      //{
        //webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/home");
      //  WaitHelper waitHelper = new WaitHelper(webDriverManager);
      //  waitHelper.WaitUntilUrlContains("home");
      //}
      output.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterTestRun]
    public static void AfterScenario(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();

    }
  }
}
