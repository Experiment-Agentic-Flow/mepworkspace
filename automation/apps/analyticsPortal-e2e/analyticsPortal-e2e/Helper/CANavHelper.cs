using analyticsPortal_e2e.Pages;
using analyticsPortal_e2e.Pages.Reports;
using Mep.Platform.Extensions.DotNet;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using System.Collections;
using System.Linq;
using System.Text.RegularExpressions;
using TechTalk.SpecFlow;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class CANavHelper
  {
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private readonly ScenarioContext _scenarioContext;
    private string testRole;
    private readonly UICommonPage _uiCommon;
    private readonly HomePage _homePage;
    private readonly ReportsPage _reportsPage;
    private readonly ReportFiltersAndDataPage _mfgReportsPage;
    private readonly ContactsPage _contactsPage;
    private readonly AlertsPage _alertsPage;
    private readonly ForecastPage _forecastPage;
    private readonly HelpPage _helpPage;
    private ITestOutputHelper _output;
    private readonly DataHelper _dataHelper;
    private CALoginHelper _caLoginHelper;

    public CANavHelper(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _scenarioContext = scenarioContext;
      testRole = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _caLoginHelper = new CALoginHelper(_webDriverManager);
      _uiCommon = new UICommonPage(_webDriverManager);
      _homePage = new HomePage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _mfgReportsPage = new ReportFiltersAndDataPage(_webDriverManager);
      _contactsPage = new ContactsPage(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _forecastPage = new ForecastPage(_webDriverManager);
      _helpPage = new HelpPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _output = output;
    }


    public void NavigateToPage(string nextPage)
    {
      _uiCommon.MenuBtnClickableWait();
      string url = _webDriverManager.WebDriver.Url;

      switch (nextPage)
      {
        case "HomeMFG":
          _uiCommon.ClickHomeButton();
          _waitHelper.WaitUntilUrlContains("home");
          _homePage.WaitForPowerBILoadingImageToClose();
          break;
        case "HomeMFGbasic":
          _uiCommon.ClickHomeButton();
          _waitHelper.WaitUntilUrlContains("home");
          break;
        case "HomeINT":
        case "HomeCTR":
          _uiCommon.ClickHomeButton();
          _waitHelper.WaitUntilUrlContains("home");
          _homePage.WaitForMyProfileCardToDisplay();
          break;
        case "ReportsMFG":
        case "ReportsCTR":
        case "ReportsINT":
          if (!url.Contains("reports"))
          {
            _uiCommon.ClickReportsButton();
            _waitHelper.WaitUntilUrlContains("reports");
            //_reportsPage.WaitForLoadingDataModalToBeVisible();
            //_reportsPage.WaitForLoadingDataModalToClose();
            _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
            _uiCommon.WaitForDataLoadingModalToClose();
            _reportsPage.WaitForReportsPageTitleToDisplay();
          }
          break;
        case "Contacts":
          _uiCommon.ClickContactsButton();
          _waitHelper.WaitUntilUrlContains("contacts");
          _contactsPage.WaitForGettingContactsModalToBeVisible();
          _contactsPage.WaitForGettingContactsModalToClose();
          break;
        case "AlertsMFG":
          _uiCommon.ClickAlertsButton();
          _waitHelper.WaitUntilUrlContains("alerts");
          _alertsPage.WaitForGettingAlertsModalToBeVisible();
          _alertsPage.WaitForGettingAlertsModalToClose();
          break;
        case "AlertsMFGbasic":
          _uiCommon.ClickAlertsButton();
          _waitHelper.WaitUntilUrlContains("alerts");
          break;
        case "Forecast":
          _uiCommon.ClickForecastButton();
          _waitHelper.WaitUntilUrlContains("forecast");
          break;
        case "Help":
        case "HelpMFG":
        case "HelpCTR":
        case "HelpINT":
          _uiCommon.NavigationButtonsClickableWait("navLinkHelp");
          _uiCommon.ClickHelpButton();
          _waitHelper.WaitUntilUrlContains("help");
          _helpPage.AllTilesContainerClickableWait();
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
        case "Forecast":
          result = _forecastPage.IsForecastPageDisplayed("AlertsMFGbasic");
          break;
        case "HelpMFG":
        case "HelpCTR":
        case "HelpINT":
          result = _helpPage.IsContactInformationTileDisplayed();
          break;
        default:
          _output.WriteLine("~~~~VerifyPageLoaded() Invalid case");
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
          //_reportsPage.WaitForLoadingDataModalToClose();
          _uiCommon.WaitForDataLoadingModalToClose();
          _output.WriteLine("~~~ Wait for default page - Reports");
          break;
        case "Manufacturer":
          _waitHelper.WaitUntilUrlContains("home", Times.MINUTE);
          _output.WriteLine("~~~ Wait for default page - Home");
          break;
        case "ManufacturerBasic":
          _waitHelper.WaitUntilUrlContains("reports", Times.MINUTE);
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
      _uiCommon.MenuBtnClickableWait();
      NavigateToPage(defaultpage);
      WaitForDefaultPageLoaded(testRole);

      switch (testRole)
      {
        case "InternalUser":
        case "Contractor":
        case "ManufacturerBasic":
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

    public void NavigateToReportsTab(string nextTab, string testRole)
    {
      _uiCommon.MenuBtnClickableWait();
      if (testRole == "ManufacturerBasic")
      {
        switch (nextTab)
        {
          case "ContentHealth":
            _reportsPage.ClickReportTab("reportsTabContentHealth");
            _waitHelper.WaitUntilUrlContains("contentHealth");
            //_reportsPage.WaitForLoadingDataModalToBeVisible();
            //_reportsPage.WaitForLoadingDataModalToClose();
            _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
            _uiCommon.WaitForDataLoadingModalToClose();
            break;
          case "Item Search":
            _reportsPage.ClickReportTab("reportsTabItemSearch");
            _waitHelper.WaitUntilUrlContains("itemSearch");
            break;
          case "Estimates":
            _reportsPage.ClickReportTab("reportsTabEstimates");
            _waitHelper.WaitUntilUrlContains(nextTab.ToLower());
            break;
          case "Purchase Requests":
            _reportsPage.ClickReportTab("reportsTabPurchaseRequests");
            _waitHelper.WaitUntilUrlContains("purchaseRequests");
            break;
          default:
            _reportsPage.ClickReportTab("reportsTab" + nextTab);
            _waitHelper.WaitUntilUrlContains(nextTab);
            break;
        }
        _waitHelper.PowerNap("small");
      }
    }

    public bool VerifyTabLoaded(string tabName)
    {
      return _reportsPage.IsTabDisplayed(tabName);
    }

    public void ClickReportTab(string nextTab)
    {
      string reportUrl = Regex.Replace(nextTab, @"\s", "").ToLowerStart();  // remove white-space and make first letter lower-case

      switch (nextTab)
      {
        case "Content Health":
          _reportsPage.ClickReportTab("reportsTabContentHealth");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Estimates":                                              // no Report, Loading Data modal does not open
          _reportsPage.ClickReportTab("reportsTabEstimates");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          return;
        case "Item Search":
          _reportsPage.ClickItemSearchReportTab();
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Purchase Requests":
          _reportsPage.ClickReportTab("reportsTabPurchaseRequests");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Trimble Construction Content":                                    // start of Internal User report tabs
          _reportsPage.ClickReportTab("reportsTabTrimbleConstructionContent");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Trimble Components":
          _reportsPage.ClickReportTab("reportsTabTrimbleComponents");
          _waitHelper.WaitUntilUrlContains("trimbleComponents");
          break;
        case "Price History":
          _reportsPage.ClickReportTab("reportsTabPriceHistory");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Account Utility":
          _reportsPage.ClickReportTab("reportsTabAccountUtility");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Site Analytics":
          _reportsPage.ClickReportTab("reportsTabSiteAnalytics");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Login Data":
          _reportsPage.ClickReportTab("reportsTabLoginData");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Sysque Activity":
          _reportsPage.ClickReportTab("reportsTabSysqueActivity");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Raw Contribution":
          _reportsPage.ClickReportTab("reportsTabRawContribution");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Manufacturer Gap Analysis":
          _reportsPage.ClickReportTab("reportsTabManufacturersGap");
          _waitHelper.WaitUntilUrlContains("manufacturersGap");
          break;
        case "Manufacturer Segmentation":
          _reportsPage.ClickReportTab("reportsTabManufacturerSegmentation");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "TC1 Seller Map":
          _reportsPage.ClickReportTab("reportsTabSellerMap");
          _waitHelper.WaitUntilUrlContains("sellerMap");
          break;
        case "Mepcontent":                                                // start of Contractor report tab
          _reportsPage.ClickReportTab("reportsTabMepContent");
          _waitHelper.WaitUntilUrlContains(reportUrl);
          break;
        case "Fabshop":
          _reportsPage.ClickReportTab("reportsTabFabShop");
          _waitHelper.WaitUntilUrlContains("fabShop");
          break;
        //Single-word tabs:  sysque, qbr, ads, downloads, quotes, models
        default:
          _reportsPage.ClickReportTab("reportsTab" + nextTab);
          _waitHelper.WaitUntilUrlContains(nextTab);
          break;
      }
      //_reportsPage.WaitForLoadingDataModalToBeVisible();
      //_reportsPage.WaitForLoadingDataModalToClose();
      _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
      _uiCommon.WaitForDataLoadingModalToClose();
      _waitHelper.PowerNap("small");
    }

    // Navigate to Reports page -if not on Reports page; Navigate to first tab and refresh if on Reports page. Return correct iFrame value in all cases
    public int ReportsPageRefresh(string reportName)
    {
      int iFrameIndex = 1;
      bool refreshCount = false;
      bool navigateCount = false;
      string url = _webDriverManager.WebDriver.Url;

      if (url.Contains("reports"))
      {
        if (_scenarioContext.Get<int>("Sequence") != 1)
        {
          if (testRole == "ManufacturerBasic"  && !url.Contains("contentHealth")) _caLoginHelper.WaitForPageRefreshNoModal();
          else _caLoginHelper.WaitForPageToRefresh();
          refreshCount = true;
        }

        if (!url.Contains("reports/" + reportName.ToLowerStart()))
        {
          ClickReportTab(reportName);
          if (url.Contains("contentHealth")) navigateCount = true;
        }
        iFrameIndex = 0;
      }
      else if (reportName == "TrimbleConstructionContent" || reportName == "ContentHealth")
      {
        NavigateToPage("ReportsMFG");
        iFrameIndex = 0;
      }
      else
      {
        NavigateToPage("ReportsMFG");
        navigateCount = true;
        ClickReportTab(reportName);
      }
      if (navigateCount && refreshCount) iFrameIndex = 1;

      return iFrameIndex;
    }
  }
}
