using MEP.automation.core.Helpers;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using System.Collections;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;
using MEP.automation.authentication.Helper;
using ecui_e2e.Pages.Estimates;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace ecui_e2e.Hooks
{
  [Binding]
  public class Hooks
  {
    private FeatureContext _featureContext;
    private ScenarioContext _scenarioContext;
    private WebDriverManager _webDriverManager;
    private ITestOutputHelper _outputHelper;

    public Hooks(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager, ITestOutputHelper outputHelper)
    {
      _featureContext = featureContext;
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _outputHelper = outputHelper;
    }

    public enum RegionIndustry
    {
      ECUIPrimary
    }

    [BeforeScenario()]
    public static void BeforeFeatureRun(WebDriverManager webDriverManager, ScenarioContext scenarioContext, FeatureContext featureContext, ITestOutputHelper outputHelper)
    {
      var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value?.ToString();

      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
      }
      else
      {
        outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title} ");
        webDriverManager.StartWebDriver(scenarioRegionIndustry);
      }

      var _estimatePage = new EstimatesPage(webDriverManager);

      if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
      {
        outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
        new LoginHelper(webDriverManager).LoginToSite(
                    login.UserName,
                    login.Password);
        _estimatePage.WaitUntilAddEstimateButtonIsVisible();
        webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
      }
      else
      {
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates");
        _estimatePage.WaitUntilAddEstimateButtonIsVisible();
      }
    
    if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates")
      {
        var estimatePage = new EstimatesPage(webDriverManager);
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates");
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        waitHelper.WaitUntilUrlContains("estimates");
        _estimatePage.WaitUntilAddEstimateButtonIsVisible();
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
