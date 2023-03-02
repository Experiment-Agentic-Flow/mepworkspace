using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;

namespace analyticsPortal_e2e.Pages
{
  class ReportsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WebDriverWait _webDriverWait;
    private IWebDriver driver;
    
    public ReportsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
      driver = _webDriverManager.WebDriver;
    }

    //  REPORTS page elements
    private By _byDefaultTitlePBI = By.CssSelector("h2#defaultTitle");
    private By _byTrimbleReportPBI = By.CssSelector("explore-canvas div.displayArea");
    private By _byLoadingDataModal = By.CssSelector("div.modal-progress");
    private By _byReportsTitleElement = By.CssSelector("div.modus-toolbar");
    private By _byReportPageTitle = By.XPath("//h4[text()='Reports']");
    private By _byPCardCaption = By.CssSelector("p.card-caption");
    private By _byInternalComponentsReport = By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to Trimble Compone']");
    private By _byContractorSysqueReport = By.CssSelector("a > span[ng-reflect-tooltip$= 'SysQue Data']");
    private By _byTabAdsReport = By.CssSelector("span[ng-reflect-tooltip= 'Search to Ads']");
    private By _byTabContentHealthReport = By.CssSelector("a.nav-link.active > span[ng-reflect-tooltip = 'Quality of your content data a']");

    private IWebElement loadingDataLogo => WebDriver.FindElement(_byPCardCaption);
    private IWebElement trimbleLoadingDataModal => WebDriver.FindElement(By.CssSelector("div.modal-progress"));
    private IWebElement trimbleReportPBI => WebDriver.FindElement(By.CssSelector("explore-canvas div.displayArea"));
    private string defaultTitlePBI => WebDriver.FindElement(By.CssSelector("h2#defaultTitle")).Text;   // Internal user
    private IWebElement accountUtilityReport => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to Account Utility']"));      // Internal user                               // Mfg user
    private IWebElement itemSearchReport => WebDriver.FindElement(By.CssSelector("span[ng-reflect-tooltip= 'Search for Trade Service Item ']"));       // Mfg user   
    private IWebElement contractorMepContentReport => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to MEPcontent Data']"));  // Contractor user
    private IWebElement reportsTabName => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip='Click to go to ']'"));

    // Methods to access Elements
    public void WaitForLoadingDataModalToBeVisible() => ActionsHelper.IsElementTextPresent(loadingDataLogo, "Loading data...");
    public bool WaitForLoadingDataModalToOpen() => ActionsHelper.IsElementVisible(_byLoadingDataModal, 9000);
    public void WaitForLoadingDataModalToClose() => ActionsHelper.IsElementInvisible(_byLoadingDataModal);
    public void WaitForReportsPageTitleToDisplay() => ActionsHelper.IsElementDisplayed(_byReportPageTitle, 5000);
    public void WaitForReportsTitleToDisplay() => WaitHelper.WaitUntilElementIsVisible(_byReportsTitleElement, 9000);

    public bool IsTrimbleComponentsReportsTabDisplayed()        // Internal user
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(_byInternalComponentsReport);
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
        isDisplayed = ActionsHelper.IsElementDisplayed(_byContractorSysqueReport);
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

    public bool IsAdsTabDisplayed()       // Manufacturer User
    {
      bool isDisplayed;
      bool isLoadingDataModalClosed;
      bool combinedResult;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(_byTabAdsReport);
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

    public bool IsContentHealthTabDisplayed()       // Manufacturer, ManufacturerBasic User
    {
      bool isDisplayed;
      bool isLoadingDataModalClosed;
      bool combinedResult;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(_byTabContentHealthReport);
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

  }
}
