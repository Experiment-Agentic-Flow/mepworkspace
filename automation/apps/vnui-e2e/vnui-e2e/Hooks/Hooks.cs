using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using OpenQA.Selenium;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using vnui_e2e.Pages.TakeoffManager;

namespace vnui_e2e.Hooks
{
  [Binding]
  public sealed class Hooks
  {
    private ISpecFlowOutputHelper _specFlowOutputHelper;
    private ScenarioContext _scenarioContext;
    private WebDriverManager _webDriverManager;

    public Hooks(ISpecFlowOutputHelper specFlowOutputHelper, ScenarioContext scenarioContext, WebDriverManager webDriverManager)
    {
      _specFlowOutputHelper = specFlowOutputHelper;
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
    }

    public enum TestAccount
    {
      VnQAPoovin
    }

    [BeforeScenario()]
    public void BeforeScenarioRun()
    {
      var testAccount = TestAccount.VnQAPoovin.ToString();

      if (!ConfigurationHelper.EnvironmentConfiguration.Logins.Exists(login => login.RegionIndustryId == testAccount))
      {
        throw new Exception($"The specified testAccount does not exist: {testAccount}");
      }
      else
      {
        _webDriverManager.StartWebDriver(testAccount);

        if (!_webDriverManager.IsWebDriverLoggedin(testAccount))
        {
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == testAccount);
          new LoginHelper(_webDriverManager).LoginToSite(login.UserName,
                                                         login.Password);
          var headerPage = new HeaderPage(_webDriverManager);
          headerPage.WaitUntilUserProfileButtonIsVisible();
          _webDriverManager.SetDriverLoggedIn(testAccount);
        }
        else
        {
          // Since our app is a single-page application, it's not applicable at this moment.
        }
      }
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

    [AfterTestRun]
    public static void AfterTestRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
