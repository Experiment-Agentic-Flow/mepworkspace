using MEP.automation.authentication.Helper;
using MEP.automation.core.Configuration;
using MEP.automation.core;
using System;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit.Abstractions;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.project.Pages;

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
        var _projectsPage = new ProjectsPage(webDriverManager);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.First(login => login.RegionIndustryId == scenarioRegionIndustry);
          new LoginHelper(webDriverManager).LoginToSite(login.UserName, login.Password);

          string url = ConfigurationHelper.EnvironmentConfiguration.BaseUrl;
          foreach (UrlQueryParam queryParam in login.AdditionalUrlQueryParams)
          {
            // Pass in the license id
            url += $"?{queryParam.Name}={queryParam.Value}";
          }
          // This call is required because the UI is expecting for the licenseId to be passed in the url
          webDriverManager.WebDriver.Navigate().GoToUrl(url);

          _projectsPage.WaitUntilCreateButtonVisible();
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else
        {
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl);
          _projectsPage.WaitUntilCreateButtonVisible();
        }
      }

      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/")
      {
        var _projectsPage = new ProjectsPage(webDriverManager);
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl);
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        _projectsPage.WaitUntilCreateButtonVisible();
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterTestRun]
    public static void AfterTestRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
