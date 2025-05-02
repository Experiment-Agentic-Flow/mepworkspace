using ecui_e2e.Helper.Estimates;
using ecui_e2e.Pages.Estimates;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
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
    private readonly FeatureContext _featureContext;
    private readonly ScenarioContext _scenarioContext;
    private ISpecFlowOutputHelper _specFlowOutputHelper;
    private readonly ITestOutputHelper _outputHelper;
    private readonly LoginHelper _loginHelper;
    private readonly WebDriverManager _webDriverManager;

    public Hooks(CreateEstimateHelper createEstimateHelper, FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager, ITestOutputHelper outputHelper,
       LoginHelper loginHelper)
    {
      _createEstimateHelper = createEstimateHelper;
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

      var _estimatePage = new EstimatesPage(webDriverManager);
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

    [AfterScenario()]
    public void Cleanup()
    {
      _createEstimateHelper.DeleteAllEstimates();
    }

    //[AfterScenario]
    //public void OnError()
    //{
    //  if (_scenarioContext.TestError != null)
    //  {
    //    string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
    //    scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
    //    var fileName = Path.ChangeExtension(scenarioTitle, "png");
    //    Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
    //    ss.SaveAsFile(fileName);
    //    _specFlowOutputHelper.AddAttachment(fileName);
    //    _specFlowOutputHelper.WriteLine("An error was encountered: " + _scenarioContext.TestError.Message);
    //    _specFlowOutputHelper.WriteLine("Error was of type: " + _scenarioContext.TestError.GetType().Name);
    //  }
    //}



    //[AfterScenario]
    //public void CloseExtraBrowserWindowsOnError()
    //{
    //  IList<string> windowsCount = new List<string>(_webDriverManager.WebDriver.WindowHandles);
    //  if (windowsCount.Count > 1)
    //  {
    //    for (int i = windowsCount.Count - 1; i >= 1; i--)
    //    {
    //      _webDriverManager.WebDriver.SwitchTo().Window(_webDriverManager.WebDriver.WindowHandles[i]).Close();
    //    }
    //    _webDriverManager.WebDriver.SwitchTo().Window(_webDriverManager.WebDriver.WindowHandles[0]);
    //  }
    //}

    [AfterFeature]
    public static void AfterFeatureRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
