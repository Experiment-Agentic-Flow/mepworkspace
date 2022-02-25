using MEP.automation.authentication.Helper;
using MEP.automation.core.Configuration;
using MEP.automation.core.Steps.Logon;
using System;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Hooks
  {
  [Binding]
  public class RegionHooks
  {
    private ScenarioContext _scenarioContext;
    public RegionHooks(ScenarioContext scenarioContext)
    {
      _scenarioContext = scenarioContext;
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
    public static void BeforeScenarioRun(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverContext webDriverContext)
    {
      var scenrioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenrioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: { scenrioRegionIndustry }");
      }
      else
      {
        webDriverContext.StartWebDriver(featureContext.FeatureInfo.Title, scenrioRegionIndustry);

        if (!webDriverContext.IsWebDriverLoggedin(featureContext.FeatureInfo.Title, scenrioRegionIndustry))
        {
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenrioRegionIndustry);
          new LogonHelper(webDriverContext).LogonToSite(
          login.UserName,
          login.Password,
          login.UserAccountType);

          webDriverContext.SetDriverLoggedIn(featureContext.FeatureInfo.Title, scenrioRegionIndustry);
        };
      }

      if (webDriverContext.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl)
      {
        webDriverContext.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl);
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterFeature]
    public static void AfterFeatureRun(FeatureContext featureContext, WebDriverContext webDriverContext)
    {
      Console.WriteLine("Finishing Feature" + featureContext.FeatureInfo.Title);
      webDriverContext.ReleaseWebDrivers(featureContext.FeatureInfo.Title);
    }
  }
}
