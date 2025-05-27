using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Helper.Estimates;
using ecui_e2e.Pages.Estimates;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Collections;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit;
using Xunit.Abstractions;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace ecui_e2e.Hooks
{
  [Binding]
  public class Hooks
  {
    private readonly CreateEstimateHelper _createEstimateHelper;
    private readonly CostLibrariesHelper _costLibrariesHelper;
    private readonly FeatureContext _featureContext;
    private readonly ScenarioContext _scenarioContext;
    private ISpecFlowOutputHelper _specFlowOutputHelper;
    private readonly ITestOutputHelper _outputHelper;
    private readonly LoginHelper _loginHelper;
    private readonly WebDriverManager _webDriverManager;

    public Hooks(CostLibrariesHelper costLibrariesHelper,CreateEstimateHelper createEstimateHelper, FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager, ITestOutputHelper outputHelper,
       LoginHelper loginHelper)
    {
      _createEstimateHelper = createEstimateHelper;
      _costLibrariesHelper = costLibrariesHelper;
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

      var _estimatesPage = new EstimatesPage(webDriverManager);
      var waitHelper = new WaitHelper(webDriverManager);

      if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
      {
        outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
        var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
        loginHelper.LoginToSite(
                   login.UserName,
                   login.Password);
        waitHelper.WaitUntilUrlContains("estimates");
        webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
      }
      else
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates");
        _estimatesPage.WaitUntilAddEstimateButtonIsVisible();
      }

      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates")
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates");
        waitHelper.WaitUntilUrlContains("estimates");
        _estimatesPage.WaitUntilAddEstimateButtonIsVisible();
      }

      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterScenario]
    public void Cleanup()
    {
      _createEstimateHelper.DeleteAllEstimates();
      _costLibrariesHelper.DeleteCostLibrary();
    }

    [AfterScenario]
    public void OnError()
    {
      if (_scenarioContext.TestError != null)
      {
        string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
        var fileName = Path.ChangeExtension(scenarioTitle, "png");
        Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
        ss.SaveAsFile(fileName);
        _specFlowOutputHelper.AddAttachment(fileName);
        _specFlowOutputHelper.WriteLine("An error was encountered: " + _scenarioContext.TestError.Message);
        _specFlowOutputHelper.WriteLine("Error was of type: " + _scenarioContext.TestError.GetType().Name);
      }
    }

    [AfterFeature]
    public static void AfterFeatureRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
