using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;

namespace analyticsPortal_e2e.Pages
{
  class AlertsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WebDriverWait _webDriverWait;
    public AlertsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
    }

    //  Elements
    private By _byLoadingAlertsModal = By.CssSelector("div.modal-content > app-spinner");
    private By _byContactsPageDefaultText = By.CssSelector("div.lead-text > span");
    private By _byAlertsPageTitleText = By.CssSelector("div > h4");

    private IWebElement ContactsPageDefaultText => WebDriver.FindElement(_byContactsPageDefaultText);
    private IWebElement AlertsPageTitleText => WebDriver.FindElement(_byAlertsPageTitleText);
    //private IWebElement ReportsTabName => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip='Click to go to ']'" + tabNae + "']"));


    // Methods to access Elements
    public bool IsAlertsPageDisplayed()
    {
      bool isDisplayed;
      bool isLoadingAlertsModalClosed;
      bool combinedResult;
      try
      {
        //isDisplayed = ActionsHelper.IsElementDisplayed(ContactsPageDefaultText, Times.MINUTE);
        isDisplayed = ActionsHelper.IsElementTextPresent(AlertsPageTitleText, "Alerts");
        //var textDisplayed = ActionsHelper.ReturnText(analytcisScoreTitleCSS, ContactsPageTitleText);
      }
      catch
      {
        isDisplayed = false;
      }

      try
      {
        isLoadingAlertsModalClosed = ActionsHelper.IsElementInvisible(_byLoadingAlertsModal);
      }
      catch
      {
        isLoadingAlertsModalClosed = false;
      }

      combinedResult = (isDisplayed && isLoadingAlertsModalClosed);
      return combinedResult;
    }

  }
}
