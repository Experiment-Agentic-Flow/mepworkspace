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

    #region By Locators

    private By _byGettingAlertsModal = By.CssSelector("div.progress-container > img[alt='Loading Animation']");
    private By _byAlertsPageTitleTextMFG = By.CssSelector("div > h4");                        
    private By _byAlertsPageTitleTextMFGbasic = By.CssSelector("div > h1");                   
    private By _byAlertsRightPanelTitle = By.CssSelector("#default-content > h1");     

    #endregion

    #region Methods
    public void WaitForGettingAlertsModalToOpen() => ActionsHelper.IsElementVisible(_byGettingAlertsModal);
    public void WaitForGettingAlertsModalToClose() => ActionsHelper.IsElementInvisible(_byGettingAlertsModal);

    public void AlertsPageClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byAlertsRightPanelTitle));          // text:  Alerts Setup
    }

    public bool IsAlertsPageDisplayed(string user)   
    {
      bool isDisplayed = false;

      try
      {
        if (user == "AlertsMFG")
        {
          AlertsPageClickableWait();
          isDisplayed = ActionsHelper.IsElementTextPresent(_byAlertsPageTitleTextMFG, "Alerts");
        }
        else if (user == "AlertsMFGbasic")
        {
          isDisplayed = ActionsHelper.IsElementTextPresent(_byAlertsPageTitleTextMFGbasic, "Alerts");
        }
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    #endregion
  }
}
