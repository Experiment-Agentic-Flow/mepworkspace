using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace analyticsPortal_e2e.Pages.Reports
{
  class ReportsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public ReportsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byLoadingDataModal = By.CssSelector("div.modal-progress");
    private By _byReportPageTitle = By.CssSelector("div.modus-toolbar > h4");
    //private By _byTextElementLoadingDataModal = By.CssSelector("p.card-caption");
    private By _byInternalComponentsReport = By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to Trimble Compone']");
    private By _byContractorSysqueReport = By.CssSelector("a > span[ng-reflect-tooltip$= 'SysQue Data']");
    private By _bySysqueTab = By.Id("reportsTabSysque");                    // Contractor user report tabs
    private By _byMepcontentTab = By.Id("reportsTabMepContent");
    private By _byFabshopTab = By.Id("reportsTabFabShop");
    private By _byContentHealthTab = By.Id("reportsTabContentHealth");      // Manufacturer user report tabs
    private By _byAdsTab = By.Id("reportsTabAds");
    private By _byItemSearchTab = By.Id("reportsTabItemSearch");
    private By _byDownloadsTab = By.Id("reportsTabDownloads");
    private By _byEstimatesTab = By.Id("reportsTabEstimates");
    private By _byQuotesTab = By.Id("reportsTabQuotes");
    private By _byPurchaseRequestsTab = By.Id("reportsTabPurchaseRequests");
    private By _byModelsTab = By.Id("reportsTabModels");
    private By _byTrimbleConstructionContentTab = By.Id("reportsTabTrimbleConstructionContent");     // Internal user report tabs
    private By _byTrimbleComponentsTab = By.Id("reportsTabTrimbleComponents");
    private By _byPriceHistoryTab = By.Id("reportsTabPriceHistory");
    private By _byAccountUtilityTab = By.Id("reportsTabAccountUtility");
    private By _bySiteAnalyticsTab = By.Id("reportsTabSiteAnalytics");
    private By _byLoginDataTab = By.Id("reportsTabLoginData");
    private By _bySysqueActivityTab = By.Id("reportsTabSysqueActivity");
    private By _byRawContributionTab = By.Id("reportsTabRawContribution");
    private By _byManufacturerGapAnalysisTab = By.Id("reportsTabManufacturersGap");
    private By _byManufacturerSegmentTab = By.Id("reportsTabManufacturerSegmentation");
    private By _byQBRTab = By.Id("reportsTabQbr");
    private By _bySellerMap = By.Id("reportsTabSellerMap");
    private By _byActiveTab = By.CssSelector("li > a[aria-selected='true'] > span[id^=\"reportsTab\"]");
    private By _byTabName = By.CssSelector("li > a > span[id^=\"reportsTab\"]");
    private By _byactive = By.CssSelector("li > a.nav-link.active > span.tab-title");

    #endregion

    #region Methods
    public bool ActiveTabIsDisplayed() => ActionsHelper.IsElementDisplayed(_byactive);
    public bool IsTabDisplayed(string tab) => ActionsHelper.IsElementTextPresent(_byActiveTab, tab.ToUpper());
    public string TextOnActiveTab() => ActionsHelper.ReturnText(_byActiveTab);
    public void ClickReportTab(string tabName) => ActionsHelper.Click(By.Id(tabName));
    public void ClickItemSearchReportTab() => ActionsHelper.Click(_byItemSearchTab);
    public void ClickTOSButton() => ActionsHelper.Click(_byLoginDataTab);
    //public void WaitForLoadingDataModalToBeVisible() => ActionsHelper.IsElementTextPresent(_byTextElementLoadingDataModal, "Loading data...");
    //public void WaitForLoadingDataModalToClose() => ActionsHelper.IsElementInvisible(_byLoadingDataModal);

    public void WaitForReportsPageTitleToDisplay() => ActionsHelper.IsElementDisplayed(_byReportPageTitle);

    public bool IsTrimbleComponentsReportsTabDisplayed()        // Internal user
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(_byTrimbleConstructionContentTab);  // _byInternalComponentsReport
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public bool IsSysQueTabDisplayed()      // Contractor user
    {
      bool isDisplayed;
      bool isLoadingDataModalClosed;
      bool combinedResult;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(_bySysqueTab);     // _byContractorSysqueReport
      }
      catch
      {
        isDisplayed = false;
      }

      try
      {
        isLoadingDataModalClosed = ActionsHelper.IsElementInvisible(_byLoadingDataModal);
      }
      catch
      {
        isLoadingDataModalClosed = false;
      }

      combinedResult = isDisplayed && isLoadingDataModalClosed;
      return combinedResult;
    }

    public bool IsContentHealthTabDisplayed()       // Manufacturer, ManufacturerBasic User
    {
      bool isDisplayed;
      bool isLoadingDataModalClosed;
      bool combinedResult;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(_byContentHealthTab);
      }
      catch
      {
        isDisplayed = false;
      }

      try
      {
        isLoadingDataModalClosed = ActionsHelper.IsElementInvisible(_byLoadingDataModal, Times.MINUTE);
      }
      catch
      {
        isLoadingDataModalClosed = false;
      }

      combinedResult = isDisplayed && isLoadingDataModalClosed;
      return combinedResult;
    }

    #endregion
  }
}
