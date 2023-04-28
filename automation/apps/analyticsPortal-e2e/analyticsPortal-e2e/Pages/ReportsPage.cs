using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace analyticsPortal_e2e.Pages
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
    private By _byTextElementLoadingDataModal = By.CssSelector("p.card-caption");
    private By _byInternalComponentsReport = By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to Trimble Compone']");
    private By _byContractorSysqueReport = By.CssSelector("a > span[ng-reflect-tooltip$= 'SysQue Data']");
    private By _bySysqueTab = By.Id("reports-tab-sysque");                    // Contractor user report tabs
    private By _byMepcontentTab = By.Id("reports-tab-mepContent");
    private By _byFabshopTab = By.Id("reports-tab-fabShop");
    private By _byTabContentHealthReport = By.CssSelector("a.nav-link.active > span[ng-reflect-tooltip = 'Quality of your content data a']");
    private By _byContentHealthTab = By.Id("reports-tab-contentHealth");      // Manufacturer user report tabs
    private By _byAdsTab = By.Id("reports-tab-ads");
    private By _byItemSearchTab = By.Id("reports-tab-itemSearch");
    private By _byDownloadsTab = By.Id("reports-tab-downloads");
    private By _byEstimatesTab = By.Id("reports-tab-estimates");
    private By _byQuotesTab = By.Id("reports-tab-quotes");
    private By _byModelsTab = By.Id("reports-tab-models");
    private By _byTrimbleConstructionContentTab = By.Id("reports-tab-trimbleConstructionContent");     // Internal user report tabs
    private By _byTrimbleComponentsTab = By.Id("reports-tab-trimbleComponents");
    private By _byAccountUtilityTab = By.Id("reports-tab-accountUtility");
    private By _bySiteAnalyticsTab = By.Id("reports-tab-siteAnalytics");
    private By _byLoginDataTab = By.Id("reports-tab-loginData");
    private By _bySysqueActivityTab = By.Id("reports-tab-sysqueActivity");
    private By _byRawContributionTab = By.Id("reports-tab-rawContribution");
    private By _byManufacturerGapAnalysisTab = By.Id("reports-tab-manufacturersGap");
    private By _byManufacturerSegmentTab = By.Id("reports-tab-manufacturerSegmentation");
    private By _byQBRTab = By.Id("reports-tab-qbr");
    private By _byActiveTab = By.CssSelector("li > a[aria-selected='true'] > span[id^=\"reports-tab\"]");
    private By _byTabName = By.CssSelector("li > a > span[id^=\"reports-tab\"]");
    private By _byactive = By.CssSelector("li > a.nav-link.active > span.tab-title");

    #endregion

    #region Methods
    public bool ActiveTabIsDisplayed() => ActionsHelper.IsElementDisplayed(_byactive);
    public bool IsTabDisplayed(string tab) => ActionsHelper.IsElementTextPresent(_byActiveTab, tab.ToUpper());
    public string TextOnActiveTab() => ActionsHelper.ReturnText(_byActiveTab);
    public void ClickReportTab(string tabName) => ActionsHelper.Click(By.Id(tabName));
    public void ClickTOSButton() => ActionsHelper.Click(_byLoginDataTab);
    public void WaitForLoadingDataModalToBeVisible() => ActionsHelper.IsElementTextPresent(_byTextElementLoadingDataModal, "Loading data...");
    public void WaitForLoadingDataModalToClose() => ActionsHelper.IsElementInvisible(_byLoadingDataModal);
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

      combinedResult = (isDisplayed && isLoadingDataModalClosed);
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

      combinedResult = (isDisplayed && isLoadingDataModalClosed);
      return combinedResult;
    }

    #endregion

  }
}
