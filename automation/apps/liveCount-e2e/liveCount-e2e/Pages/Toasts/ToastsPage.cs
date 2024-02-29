using MEP.automation.core;
using OpenQA.Selenium;

namespace liveCount_e2e.Pages.Toasts
{
  public class ToastsPage : BasePageModel
  {
    public ToastsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byToastMessage = By.CssSelector("[class= \"dx-toast-message\"]");

    #endregion // By Locators

    #region // Methods

    public string ReturnToastMessage() => ActionsHelper.ReturnText(_byToastMessage);

    public void WaitForInvisibilityOfToastMessage() => WaitHelper.WaitUntilElementIsInvisible(_byToastMessage);

    public void WaitForVisibilityOfToastMessage() => WaitHelper.WaitUntilElementIsVisible(_byToastMessage);

    #endregion // Methods
  }
}
