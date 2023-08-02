using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System.Collections;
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
      VnQAPoovin,
      VnQAVenkat,
      VnQATest1
    }

    [BeforeScenario()]
    public void BeforeScenarioRun(ScenarioContext scenarioContext)
    {
      var scenarioTestAccount = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      if (!Enum.GetValues(typeof(TestAccount)).Cast<TestAccount>().Any(ri => ri.ToString() == scenarioTestAccount))
      {
        throw new Exception($"The specified regionIndustry is invalid: {scenarioTestAccount}");
      }
      else
      {
        _webDriverManager.StartWebDriver(scenarioTestAccount);

        if (!_webDriverManager.IsWebDriverLoggedin(scenarioTestAccount))
        {
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioTestAccount);
          new LoginHelper(_webDriverManager).LoginToSite(login.UserName,
                                                         login.Password);
          var headerPage = new HeaderPage(_webDriverManager);
          headerPage.WaitUntilUserProfileButtonIsVisible();
          _webDriverManager.SetDriverLoggedIn(scenarioTestAccount);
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
