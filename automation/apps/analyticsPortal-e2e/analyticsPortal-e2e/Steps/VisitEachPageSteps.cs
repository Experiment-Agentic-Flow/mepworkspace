using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using System.Diagnostics.CodeAnalysis;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  [ExcludeFromCodeCoverage]
  [Binding]
  public sealed class VisitEachPageSteps                
  {
    private readonly ScenarioContext _scenarioContext;
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ModusNavHelper _modusNavHelper;
    private readonly DataHelper _dataHelper;
    private readonly PublicHomePage _publicHomePage;
    private readonly UICommonPage _uICommonPage;
    private readonly CALoginHelper _caLoginHelper;

    public VisitEachPageSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _uICommonPage = new UICommonPage(_webDriverManager);
      _caLoginHelper = new CALoginHelper(_webDriverManager, output);
      _modusNavHelper = new ModusNavHelper(_webDriverManager, output);
      _dataHelper = new DataHelper(output);
      _output = output;
    }

    [Given(@"the user '(.*)' has logged in")]
    public void GivenLoggedInAsUser(string role)
    {
      _scenarioContext.Add("user", role);
      _webDriverManager.SwitchWebDriver(role);
      _publicHomePage.WaitForSignInLogoToBeInvisible();
      _uICommonPage.MenuBtnClickableWait();
      Thread.Sleep(1000);
    }

    [When(@"User lands on the default page")]
    public void WhenLandsOnTheDefaultPage()
    {
      _uICommonPage.MenuBtnClickableWait();
      string testRole = _scenarioContext.Get<string>("user");
      _modusNavHelper.DefaultPageLoaded(testRole);
    }

    [Then(@"Assert that default page is displayed")]
    public void ThenAssertThatDefaultPageIsDisplayed()
    {
      string defaultpage = _dataHelper.GetDataSetting(_scenarioContext.Get<string>("user"), "DefaultPage");   // verify 'user' has landed on the specified page
      bool result = _modusNavHelper.VerifyPageLoaded(defaultpage);                 
      Assert.True(result);
    }

    [Given(@"User logs out of CA")]
    public void GivenUserLogsOutOfCA()
    {
      string testRole = _scenarioContext.Get<string>("user");
      if (_webDriverManager.IsWebDriverLoggedin(testRole))
      {
        Thread.Sleep(1000);
        _uICommonPage.MenuBtnClickableWait();
        _uICommonPage.ClickLogoutButton();
        Thread.Sleep(1000);
      }

    }

    [Given(@"Start login process for '(.*)' from public Home page")]
    public void GivenStartLoginProcessForFromPublicHomePage(string role)
    {
      var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == role);
      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/?automation=true");
      _publicHomePage.WaitForSignInLinkToBeVisible();
      _caLoginHelper.StartByClickingSigninButton();
      _caLoginHelper.LoginAs(login.UserName, login.Password);
      _scenarioContext.Add("user", role);
      _output.WriteLine(" current URL= " + _modusNavHelper.GetUrl());
    }

    [When(@"User navigates to (.*) page in CA")]
    public void WhenUserNavigatesToNextPageInCA(string next)
    {
      if (next.Equals("Second"))
      {
        _scenarioContext.Add("next", "Second");
      }
      else
      {
        _scenarioContext["next"] = next;
      }
      string targetPage = _dataHelper.GetDataSetting(_scenarioContext.Get<string>("user"), next + "Page");    // read setting for 'next' page for specified 'user'  
      Thread.Sleep(1000);
      _modusNavHelper.NavigateToPage(targetPage);
    }

    [Then(@"Assert that correct page is displayed")]
    public void ThenAssertThatCorrectPageIsDisplayed()
    {
      string targetPage = _dataHelper.GetDataSetting(_scenarioContext.Get<string>("user"), _scenarioContext.Get<string>("next") + "Page");
      bool result = _modusNavHelper.VerifyPageLoaded(targetPage);                                     // verify User has landed on the specified page
      _output.WriteLine("  ---- Asserting CORRECT page displayed.  targetpage= " + targetPage);
      Assert.True(result);
    }

  }
}
