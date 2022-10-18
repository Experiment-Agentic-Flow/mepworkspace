using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.authentication.Helper;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;
using System.Diagnostics.CodeAnalysis;
using System.Threading;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  [ExcludeFromCodeCoverage]
  class CALoginHelper
  {
    private WebDriverWait _webDriverWait;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private readonly UICommonPage _uiCommonPage;
    private readonly PublicHomePage _publicHomePage;
    private readonly HomePage _homePage;
    private readonly ReportsPage _reportsPage;
    private readonly ContactsPage _contactsPage;
    private readonly AlertsPage _alertsPage;
    private readonly HelpPage _helpPage;
    private readonly TidPage _tidPage;
    private readonly ModusNavHelper _modusNavHelper;
    private ITestOutputHelper _output;
    private readonly LoginHelper _loginHelper;

    public CALoginHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _uiCommonPage = new UICommonPage(_webDriverManager);
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _homePage = new HomePage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _contactsPage = new ContactsPage(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _helpPage = new HelpPage(_webDriverManager);
      _tidPage = new TidPage(_webDriverManager);
      _modusNavHelper = new ModusNavHelper(_webDriverManager, output);
      _output = output;
      _webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
      _loginHelper = new LoginHelper(_webDriverManager);
    }

    public void StartByClickingSigninButton() => _publicHomePage.ClickSigninButton();

    public void DefaultPageReports()
    {
      _publicHomePage.WaitForSignInLogoToBeInvisible();
      _reportsPage.WaitForLoadingDataModalToClose();
      _uiCommonPage.MenuBtnClickableWait();
      _reportsPage.WaitForReportsPageTitleToDisplay();

    }

    public void WaitForLoginToFinish()
    {
      _output.WriteLine("^^^ GivenLoggedInAsUser() > current URL= " + _modusNavHelper.GetUrl());
      _uiCommonPage.MenuBtnClickableWait();

      if (_webDriverManager.WebDriver.Url.Contains("reports"))
      {
        _reportsPage.WaitForLoadingDataModalToBeVisible();
        _reportsPage.WaitForLoadingDataModalToClose();
        _reportsPage.WaitForReportsPageTitleToDisplay();
      }
      else
      {
        _homePage.WaitForHomePageContentToDisplay();
      }
    }

    public void LoginAs(string username, string password)
    {
      _tidPage.EnterAutomationUser(username);
      _tidPage.EnterAutomationPassword(password);
      _tidPage.ClickAutomationSubmit();
    }

    public void HooksUserLogin(WebDriverManager webDriverManager, string role)
    {
      _output.WriteLine($"ORIG Logging in webdriver for 'featureContext.FeatureInfo.Title'");
      var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == role);
      _publicHomePage.WaitForSignInLinkToBeVisible();
      StartByClickingSigninButton();
      _loginHelper.LoginToSite(
          login.UserName,
          login.Password
          );

      WaitForLoginToFinish();
      webDriverManager.SetDriverLoggedIn(role);
    }

  }
}
