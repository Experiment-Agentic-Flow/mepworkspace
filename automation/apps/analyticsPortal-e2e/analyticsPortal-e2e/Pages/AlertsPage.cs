using MEP.automation.core;
//using MEP.automation.core.Pages;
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

    private IWebElement AlertsPageTitleText => WebDriver.FindElement(_byAlertsPageTitleText);


    // Methods to access Elements
    public bool WaitForGettingAlertsModalToClose() => ActionsHelper.IsElementInvisible(_byLoadingAlertsModal, 5000);

    public bool IsAlertsPageDisplayed()
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementTextPresent(AlertsPageTitleText, "Alerts");
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

  }
}
