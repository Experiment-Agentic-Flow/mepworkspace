using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;

namespace analyticsPortal_e2e.Pages
{
  class AlertsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public AlertsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    //  Elements
    private By _byLoadingAlertsModal = By.CssSelector("div.modal-content > app-spinner");
    private By _byAlertsPageTitleTextMFG = By.CssSelector("div > h4");                        // element locator for MFG user
    private By _byAlertsPageTitleTextMFGbasic = By.CssSelector("div > h1");                   // element locator for MFGbasic user
    private By _byAlertsListLeftPanel = By.Id("list-group");
    private By _byAlertsRightPanelTitle = By.CssSelector("#default-content > h1");            // text:  Alerts Setup

    private IWebElement AlertsPageTitleTextMFG => WebDriver.FindElement(_byAlertsPageTitleTextMFG);
    private IWebElement AlertsPageTitleTextMFGbasic => WebDriver.FindElement(_byAlertsPageTitleTextMFGbasic);


    // Methods to access Elements
    public void WaitForGettingAlertsModalToClose() => ActionsHelper.IsElementInvisible(_byLoadingAlertsModal);
    public void WaitForAlertsListToDisplay() => ActionsHelper.IsElementDisplayed(_byAlertsListLeftPanel);

    public void AlertsPageClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byAlertsRightPanelTitle));
    }

    public bool IsAlertsPageDisplayed(string user)   
    {
      bool isDisplayed = false;

      try
      {
        if (user == "AlertsMFG")
        {
          AlertsPageClickableWait();
          isDisplayed = ActionsHelper.IsElementTextPresent(AlertsPageTitleTextMFG, "Alerts");
        }
        else if (user == "AlertsMFGbasic")
        {
          isDisplayed = ActionsHelper.IsElementTextPresent(AlertsPageTitleTextMFGbasic, "Alerts");
        }
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }
  }
}
