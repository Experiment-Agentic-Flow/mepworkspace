using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using System.Threading;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class ModusNavHelper
  {
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private readonly UICommonPage _uICommonPage;
    private readonly PublicHomePage _publicHomePage;
    private readonly HomePage _homePage;
    private readonly ReportsPage _reportsPage;
    private readonly ContactsPage _contactsPage;
    private readonly AlertsPage _alertsPage;
    private readonly HelpPage _helpPage;
    private readonly TidPage _tidPage;
    private ITestOutputHelper _output;
    private readonly DataHelper _dataHelper;
    private readonly CALoginHelper _caLoginHelper;

    public ModusNavHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _uICommonPage = new UICommonPage(_webDriverManager);
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _homePage = new HomePage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _contactsPage = new ContactsPage(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _helpPage = new HelpPage(_webDriverManager);
      _tidPage = new TidPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _caLoginHelper = new CALoginHelper(_webDriverManager, output);
      _output = output;
    }


    public void NavigateToPage(string nextPage)
    {
      _uICommonPage.MenuBtnClickableWait();

      switch (nextPage)
      {
        case "HomeMFG":
          _uICommonPage.ClickHomeButton();
          _waitHelper.WaitUntilUrlContains("home");
          _homePage.WaitForPowerBILoadingImageToClose();    
          break;
        case "HomeMFGbasic":
          _uICommonPage.ClickHomeButton();
          _waitHelper.WaitUntilUrlContains("home");
          break;
        case "HomeINT":                                    
        case "HomeCTR":                                     
          _uICommonPage.ClickHomeButton();
          _waitHelper.WaitUntilUrlContains("home");
          _homePage.WaitForMyProfileCardToDisplay();
          break;
        case "ReportsMFG":
        case "ReportsCTR":
        case "ReportsINT":
          _uICommonPage.ClickReportsButton();
          _waitHelper.WaitUntilUrlContains("reports");
          _reportsPage.WaitForLoadingDataModalToClose();
          _reportsPage.WaitForReportsPageTitleToDisplay();
          break;
        case "Contacts":
          _uICommonPage.ClickContactsButton();
          _waitHelper.WaitUntilUrlContains("contacts");
          _contactsPage.WaitForGettingContactsModalToBeVisible();
          _contactsPage.WaitForGettingContactsModalToClose();
          break;
        case "AlertsMFG":
          _uICommonPage.ClickAlertsButton();
          _waitHelper.WaitUntilUrlContains("alerts");
          _alertsPage.WaitForGettingAlertsModalToClose();
          _alertsPage.AlertsPageClickableWait();
          break;
        case "AlertsMFGbasic":
          _uICommonPage.ClickAlertsButton();
          _waitHelper.WaitUntilUrlContains("alerts");
          break;
        case "Help":
        case "HelpMFG":
        case "HelpCTR":
        case "HelpINT":
          _uICommonPage.NavigationButtonsClickableWait("nav-link-help");
          _waitHelper.PowerNap("small");
          _uICommonPage.ClickHelpButton();
          _waitHelper.WaitUntilUrlContains("help");
          _helpPage.ContactInfoCardClickableWait();
          break;
        default:
          _output.WriteLine("Invalid page");
          break;
      }
      _waitHelper.PowerNap("medium");
    }

    public bool VerifyPageLoaded(string targetPage)
    {
      bool result = false;

      switch (targetPage)
      {
        case "HomeMFG":
          result = _homePage.IsAnalyticsScoreReportsDisplayed();
          break;
        case "HomeMFGbasic":
          result = _homePage.IsMFGBasicSummaryReportsDisplayed();
          break;
        case "HomeCTR":
          result = _homePage.IsGoToReportsButtonDisplayed();
          break;
        case "HomeINT":
          result = _homePage.IsShowAboutInfoButtonDisplayed();          
          break;
        case "ReportsMFG":
          result = _reportsPage.IsContentHealthTabDisplayed();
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
        case "AlertsMFG":
          result = _alertsPage.IsAlertsPageDisplayed("AlertsMFG");
          break;
        case "AlertsMFGbasic":
          result = _alertsPage.IsAlertsPageDisplayed("AlertsMFGbasic");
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

    public void WaitForDefaultPageLoaded(string userRole)
    {

      switch (userRole)
      {
        case "InternalUser":
        case "Contractor":
          _waitHelper.WaitUntilUrlContains("reports", Times.MINUTE);
          _reportsPage.WaitForLoadingDataModalToClose();
          _output.WriteLine("~~~ Wait for default page - Reports");
          break;
        case "Manufacturer":
          _waitHelper.WaitUntilUrlContains("home", Times.MINUTE);
          _output.WriteLine("~~~ Wait for default page - Home");
          break;
        case "ManufacturerBasic":
          _waitHelper.WaitUntilUrlContains("reports/contentHealth", Times.MINUTE);
          _output.WriteLine("~~~ Wait for default page - Reports/ContentHealth tab");
          break;
        default:
          _output.WriteLine("~~~ Invalid page");
          break;
      }
    }

    public void NavigateToDefaultPage(string testRole)
    {
      string defaultpage = _dataHelper.GetDataSetting(testRole, "DefaultPage");
      _uICommonPage.MenuBtnClickableWait();
      NavigateToPage(defaultpage);
      WaitForDefaultPageLoaded(testRole);

      switch (testRole)
      {
        case "InternalUser":
        case "Contractor":
          _waitHelper.WaitUntilUrlContains("reports", Times.MINUTE);
          break;
        case "Manufacturer":
          _waitHelper.WaitUntilUrlContains("home", Times.MINUTE);
          break;
        default:
          _output.WriteLine("~~~ Invalid page");
          break;
      }
    }
  }
}
