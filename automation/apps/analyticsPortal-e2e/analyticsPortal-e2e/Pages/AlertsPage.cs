using MEP.automation.core;
using OpenQA.Selenium;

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
