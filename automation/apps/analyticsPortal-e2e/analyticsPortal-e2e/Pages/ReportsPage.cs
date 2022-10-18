using MEP.automation.core;
//using MEP.automation.core.Pages;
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
    public ReportsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
    }

    //  REPORTS page elements
    private By _byDefaultTitlePBI = By.CssSelector("h2#defaultTitle");
    private By _byTrimbleReportPBI = By.CssSelector("explore-canvas div.displayArea");
    private By _byLoadingDataModal = By.CssSelector("div.modal-progress");
    private By _byReportsTitleElement = By.CssSelector("div.modus-toolbar");
    private By _pCardCaption = By.CssSelector("p.card-caption");

    private IWebElement loadingDataLogo => WebDriver.FindElement(_pCardCaption);
    private IWebElement reportsPageTitle => WebDriver.FindElement(By.XPath("//h4[text()='Reports']"));
    private IWebElement trimbleLoadingDataModal => WebDriver.FindElement(By.CssSelector("div.modal-progress"));
    private IWebElement trimbleReportPBI => WebDriver.FindElement(By.CssSelector("explore-canvas div.displayArea"));
    private string defaultTitlePBI => WebDriver.FindElement(By.CssSelector("h2#defaultTitle")).Text;
    private IWebElement internalComponentsReport => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to Trimble Compone']"));   // Internal user
    private IWebElement accountUtilityReport => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to Account Utility']"));      // Internal user
    private IWebElement adsReport => WebDriver.FindElement(By.CssSelector("span[ng-reflect-tooltip= 'Search to Ads']"));                                // Mfg user
    private IWebElement itemSearchReport => WebDriver.FindElement(By.CssSelector("span[ng-reflect-tooltip= 'Search for Trade Service Item ']"));       // Mfg user

    private IWebElement contractorSysQueReport => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to SysQue Data']"));  // Contractor user
    private IWebElement contractorSysQueReport2 => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip$= 'SysQue Data']"));
    private IWebElement contractorMepContentReport => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to MEPcontent Data']"));  // Contractor user
    private IWebElement reportsTabName => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip='Click to go to ']'"));


    // Methods to access Elements
    public void WaitForLoadingDataModalToBeVisible() => ActionsHelper.IsElementTextPresent(loadingDataLogo, "Loading data...");
    public bool WaitForLoadingDataModalToOpen() => ActionsHelper.IsElementVisible(_byLoadingDataModal, 9000);
    public bool WaitForLoadingDataModalToClose() => ActionsHelper.IsElementInvisible(_byLoadingDataModal, 9000);
    public bool WaitForReportsPageTitleToDisplay() => ActionsHelper.IsElementDisplayed(reportsPageTitle, 5000);
    public void WaitForReportsTitleToDisplay() => WaitHelper.WaitUntilElementIsVisible(_byReportsTitleElement, 9000);

    public bool IsTrimbleComponentsReportsTabDisplayed()        // Internal user
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(internalComponentsReport, Times.MINUTE);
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
        isDisplayed = ActionsHelper.IsElementDisplayed(contractorSysQueReport2);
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
        isDisplayed = ActionsHelper.IsElementDisplayed(adsReport);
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
