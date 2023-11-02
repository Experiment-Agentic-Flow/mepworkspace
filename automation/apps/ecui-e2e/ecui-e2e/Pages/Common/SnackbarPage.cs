using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class SnackbarPage : BasePageModel
  {
    public SnackbarPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _bySnackbar = By.Id("snackbar");
    private By _bySnackbarText = By.Id("snackbar-text");
    private By _bySnackbarUndo = By.Id("snackbar-btn-txt");
    #endregion // By Locators

    #region // Methods

    public void ClickSnackbarUndo()
    {
      WaitForSnackbarToBeVisible();
      ActionsHelper.Click(_bySnackbarUndo);
    }

    public string GetSnackbarText()
    {
      WaitForSnackbarToBeVisible();
      return ActionsHelper.ReturnText(_bySnackbarText);
    }

    public void WaitForSnackbarToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_bySnackbar);

    public void WaitForSnackbarToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySnackbar);
    #endregion // Methods
  }
}
