using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helper;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;
using System.Diagnostics.CodeAnalysis;
using System.Threading;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  [ExcludeFromCodeCoverage]
  class ModusNavHelper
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
    private ITestOutputHelper _output;

    public ModusNavHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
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
      _output = output;
      _webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
    }

    public void StartByClickingSigninButton() => _publicHomePage.ClickSigninButton();
    public void StartByClickingLearnAboutMFGlink() => _publicHomePage.ClickLearnAboutManufacturersLink();

    public void page_load_complete()
    {
      _webDriverWait.Until(d => ((IJavaScriptExecutor)d).ExecuteScript("return document.readyState").Equals("complete"));
      IJavaScriptExecutor js = (IJavaScriptExecutor)_webDriverManager.WebDriver;
      WebDriverWait wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
      wait.Until(wd => js.ExecuteScript("return document.readyState").ToString() == "complete");
    }

    public void NavigateToPage(string nextPage)
    {

      switch (nextPage)
      {
        case "HomeMFG":
          _uiCommonPage.clickHomeButton();
          _waitHelper.WaitUntilUrlContains("home");
          _homePage.WaitForPowerBILoadingImageToClose();    
          break;
        case "HomeINT":                                    
        case "HomeCTR":                                     
          _uiCommonPage.clickHomeButton();
          _waitHelper.WaitUntilUrlContains("home");
          _homePage.WaitForMyProfileCardToDisplay();
          break;
        case "ReportsMFG":
        case "ReportsCTR":
        case "ReportsINT":
          _uiCommonPage.clickReportsButton();
          _waitHelper.WaitUntilUrlContains("reports");
          _reportsPage.WaitForLoadingDataModalToClose();
          _reportsPage.WaitForReportsPageTitleToDisplay();
          break;
        case "Contacts":
          _uiCommonPage.clickContactsButton();
          _waitHelper.WaitUntilUrlContains("contacts");
          _contactsPage.WaitForGettingContactsModalToClose();
          break;
        case "Alerts":
          _uiCommonPage.clickAlertsButton();
          _waitHelper.WaitUntilUrlContains("alerts");
          _alertsPage.WaitForGettingAlertsModalToClose();
          break;
        case "HelpMFG":
        case "HelpCTR":
        case "HelpINT":
          _uiCommonPage.clickHelpButton();
          _waitHelper.WaitUntilUrlContains("help");
          _helpPage.WaitForContactInformationCardToDisplay();
          break;
        default:
          _output.WriteLine("Invalid page");
          break;
      }
      Thread.Sleep(2000);
    }

    public bool VerifyPageLoaded(string targetPage)
    {
      bool result = false;

      switch (targetPage)
      {
        case "HomeMFG":
          result = _homePage.IsAnalyticsScoreReportsDisplayed();
          break;
        case "HomeCTR":
          result = _homePage.IsGoToReportsButtonDisplayed();
          break;
        case "HomeINT":
          result = _homePage.IsShowAboutInfoButtonDisplayed();          
          break;
        case "ReportsMFG":
          result = _reportsPage.IsAdsTabDisplayed();
          break;
        case "ReportsCTR":
          result = _reportsPage.IsSysQueTabDisplayed();
          break;
        case "ReportsINT":
          result = _reportsPage.IsTrimbleComponentsReportsTabDisplayed();
          break;
        case "Contacts":
          result = _contactsPage.IsContactsPageDisplayed();
          break;
        case "Alerts":
          result = _alertsPage.IsAlertsPageDisplayed();
          break;
        case "HelpMFG":
        case "HelpCTR":
          result = _helpPage.IsHelpPageDisplayed();
          break;
        case "HelpINT":
          result = _helpPage.FindFirstUserGuideButton();
          break;
        default:
          _output.WriteLine("~~~~ Invalid case");
          break;
      }

      return result;
    }

    public void DefaultPageLoaded(string userRole)
    {
      _publicHomePage.WaitForSignInLogoToBeInvisibile();

      switch (userRole)
      {
        case "Internal":
        case "Contractor":
          _waitHelper.WaitUntilUrlContains("reports", Times.MINUTE);
          _output.WriteLine("~~~ Internal or Contractor user - Reports page");
          break;
        case "Manufacturer":
          _waitHelper.WaitUntilUrlContains("home", Times.MINUTE);
          _output.WriteLine("~~~ Manufacturer user - Home page");
          break;
        default:
          _output.WriteLine("~~~ Invalid page");
          break;
      }
    }

  }
}
