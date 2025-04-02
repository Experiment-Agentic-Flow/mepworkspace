using ecui_e2e.Pages.Estimates;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using System.Collections;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace ecui_e2e.Hooks
{
  [Binding]
  public class Hooks
  {
    private readonly FeatureContext _featureContext;
    private readonly ScenarioContext _scenarioContext;
    private readonly ITestOutputHelper _outputHelper;
    private readonly LoginHelper _loginHelper;
    private readonly WebDriverManager _webDriverManager;

    public Hooks(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager, ITestOutputHelper outputHelper,
       LoginHelper loginHelper)
    {
      _featureContext = featureContext;
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _outputHelper = outputHelper;
      _loginHelper = loginHelper;
    }

    public enum RegionIndustry
    {
      ECUIPrimary
    }

    [BeforeScenario()]
    public static void BeforeFeatureRun(WebDriverManager webDriverManager, ScenarioContext scenarioContext, FeatureContext featureContext,
      ITestOutputHelper outputHelper, LoginHelper loginHelper)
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

      var _estimatePage = new EstimatesListPage(webDriverManager);
      var waitHelper = new WaitHelper(webDriverManager);

      if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
      {
        outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
        var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
        loginHelper.LoginToSite(
                   login.UserName,
                   login.Password);
        _estimatePage.WaitUntilAddEstimateButtonIsVisible();
        webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
      }
      else
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates");
        _estimatePage.WaitUntilAddEstimateButtonIsVisible();
      }

      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates")
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates");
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
