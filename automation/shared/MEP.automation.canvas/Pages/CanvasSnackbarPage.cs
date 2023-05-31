using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasSnackbarPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public CanvasSnackbarPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _bySnackbarCancelButton = By.Id("snackbarCancelButton");
    private By _bySnackBarNextButton = By.Id("snackbarOkButton");
    private By _bySnackBarTextContent = By.ClassName("snackbar-content");

    #endregion

    #region Methods

    public void ClickSnackbarCancelButton() => ActionsHelper.Click(_bySnackbarCancelButton);
    public void ClickSnackbarNextButton() => ActionsHelper.Click(_bySnackBarNextButton);
    public string ReturnTextSnackBarTextContent() => ActionsHelper.ReturnText(_bySnackBarTextContent);

    #endregion

  }
}
