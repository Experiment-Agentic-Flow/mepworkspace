using MEP.automation.core;
using OpenQA.Selenium;

namespace analyticsPortal_e2e.Pages
{
  class AlertsPage : BasePageModel
  {
    public AlertsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    //  Elements
    private By _byLoadingAlertsModal = By.CssSelector("div.modal-content > app-spinner");
    private By _byAlertsPageTitleTextMFG = By.CssSelector("div > h4");                        // element locator for MFG user
    private By _byAlertsPageTitleTextMFGbasic = By.CssSelector("div > h1");                   // element locator for MFGbasic user

    private IWebElement AlertsPageTitleTextMFG => WebDriver.FindElement(_byAlertsPageTitleTextMFG);
    private IWebElement AlertsPageTitleTextMFGbasic => WebDriver.FindElement(_byAlertsPageTitleTextMFGbasic);


    // Methods to access Elements
    public bool WaitForGettingAlertsModalToClose() => ActionsHelper.IsElementInvisible(_byLoadingAlertsModal);

    public bool IsAlertsPageDisplayed(string user)
    {
      bool isDisplayed = false;

      try
      {
        if (user == "AlertsMFG")
        {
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
