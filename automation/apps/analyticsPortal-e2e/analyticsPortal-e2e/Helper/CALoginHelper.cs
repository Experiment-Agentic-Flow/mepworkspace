using analyticsPortal_e2e.Pages;
using analyticsPortal_e2e.Pages.Reports;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow.Infrastructure;

namespace analyticsPortal_e2e.Helper
{
  public class CALoginHelper
  {
    private WebDriverManager _webDriverManager;
    private readonly UICommonPage _uiCommon;
    private readonly PublicHomePage _publicHomePage;
    private readonly HomePage _homePage;
    private readonly ReportsPage _reportsPage;
    private readonly AlertsPage _alertsPage;
    private ISpecFlowOutputHelper _output;
    private WaitHelper _waitHelper;

    public CALoginHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _uiCommon = new UICommonPage(_webDriverManager);
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _homePage = new HomePage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public CALoginHelper(WebDriverManager webDriverManager, ISpecFlowOutputHelper specFlowOutputHelper) : base()
    {
      _webDriverManager = webDriverManager;
      _uiCommon = new UICommonPage(_webDriverManager);
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
      _output = specFlowOutputHelper;
    }

    public void StartByClickingSigninButton() => _publicHomePage.ClickSigninButton();

    public void WaitForLoginToFinish()
    {
      _publicHomePage.WaitForSignInLogoToBeInvisible();
      _uiCommon.MenuBtnClickableWait();

      string currentUrl = _webDriverManager.WebDriver.Url;
      if (currentUrl.Contains("reports"))
      {
        //_reportsPage.WaitForLoadingDataModalToBeVisible();
        //_reportsPage.WaitForLoadingDataModalToClose();
        _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
        _uiCommon.WaitForDataLoadingModalToClose();
        _reportsPage.WaitForReportsPageTitleToDisplay();
      }
      else if(currentUrl.Contains("home"))
      {
        _homePage.WaitForHomePageContentToDisplay();
      }
      else if (currentUrl.Contains("alerts"))
      {
        _waitHelper.WaitUntilUrlContains("alerts");
        _alertsPage.WaitForGettingAlertsModalToBeVisible();
        _alertsPage.WaitForGettingAlertsModalToClose();
      }
    }

    public void WaitForPageToRefresh()
    {
      string currentUrl = _webDriverManager.WebDriver.Url;
      _webDriverManager.WebDriver.Navigate().Refresh();
      _publicHomePage.WaitForSignInLogoToBeInvisible();
      _waitHelper.WaitUntilUrlContains(currentUrl);

      if (currentUrl.Contains("reports"))
      {
        //_reportsPage.WaitForLoadingDataModalToBeVisible();
        //_reportsPage.WaitForLoadingDataModalToClose();
        _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
        _uiCommon.WaitForDataLoadingModalToClose();
        _reportsPage.WaitForReportsPageTitleToDisplay();
      }
      else if (currentUrl.Contains("home"))
      {
        _homePage.WaitForHomePageContentToDisplay();
      }
      else if (currentUrl.Contains("alerts"))
      {
        _waitHelper.WaitUntilUrlContains("alerts");
        _alertsPage.WaitForGettingAlertsModalToBeVisible();
        _alertsPage.WaitForGettingAlertsModalToClose();
      }

      _uiCommon.MenuBtnClickableWait();
    }

    public void WaitForPageRefreshNoModal()
    {
      string currentUrl = _webDriverManager.WebDriver.Url;
      _webDriverManager.WebDriver.Navigate().Refresh();
      _publicHomePage.WaitForSignInLogoToBeInvisible();
      _waitHelper.WaitUntilUrlContains(currentUrl);

      if (currentUrl.Contains("reports"))
      {
        _reportsPage.WaitForReportsPageTitleToDisplay();
      }
      else if (currentUrl.Contains("alerts"))
      {
        _waitHelper.WaitUntilUrlContains("alerts");
        _alertsPage.WaitForGettingAlertsModalToBeVisible();
        _alertsPage.WaitForGettingAlertsModalToClose();
      }

      _uiCommon.MenuBtnClickableWait();
    }

    public void ErrorRecoveryRefreshPage()
    {
      _output.WriteLine("Error page, " + _uiCommon.ReturnTextUnexpectedError());
      _webDriverManager.WebDriver.Navigate().Back();
      _waitHelper.PowerNap("small");
      _webDriverManager.WebDriver.Navigate().Refresh();
      _publicHomePage.WaitForSignInLogoToBeInvisible();

      string currentUrl = _webDriverManager.WebDriver.Url;
      if (currentUrl.Contains("reports"))
      {
        //_reportsPage.WaitForLoadingDataModalToBeVisible();
        //_reportsPage.WaitForLoadingDataModalToClose();
        _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
        _uiCommon.WaitForDataLoadingModalToClose();
        _reportsPage.WaitForReportsPageTitleToDisplay();
      }
      else if (currentUrl.Contains("alerts"))
      {
        _waitHelper.WaitUntilUrlContains("alerts");
        _alertsPage.WaitForGettingAlertsModalToBeVisible();
        _alertsPage.WaitForGettingAlertsModalToClose();
      }
      _output.WriteLine("~~~ current URL= {0}",currentUrl);
      _uiCommon.MenuBtnClickableWait();
    }
  }
}
