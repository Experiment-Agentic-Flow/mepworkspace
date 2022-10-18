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
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  [ExcludeFromCodeCoverage]
  class CALoginHelper
  {
    private WebDriverManager _webDriverManager;
    private readonly UICommonPage _uICommonPage;
    private readonly PublicHomePage _publicHomePage;
    private readonly HomePage _homePage;
    private readonly ReportsPage _reportsPage;
    private readonly TidPage _tidPage;
    private readonly ModusNavHelper _modusNavHelper;
    private ITestOutputHelper _output;
    private readonly LoginHelper _loginHelper;

    public CALoginHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _uICommonPage = new UICommonPage(_webDriverManager);
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _homePage = new HomePage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _tidPage = new TidPage(_webDriverManager);
      _modusNavHelper = new ModusNavHelper(_webDriverManager, output);
      _output = output;
      _loginHelper = new LoginHelper(_webDriverManager);
    }

    public void StartByClickingSigninButton() => _publicHomePage.ClickSigninButton();

    public void DefaultPageReports()
    {
      _publicHomePage.WaitForSignInLogoToBeInvisible();
      _reportsPage.WaitForLoadingDataModalToClose();
      _uICommonPage.MenuBtnClickableWait();
      _reportsPage.WaitForReportsPageTitleToDisplay();

    }

    public void WaitForLoginToFinish()
    {
      //_output.WriteLine("^^^ GivenLoggedInAsUser() > current URL= " +  _webDriverManager.WebDriver.Url); 
      _uICommonPage.MenuBtnClickableWait();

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
