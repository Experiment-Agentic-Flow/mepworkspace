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

    // By Elements
    private By _bySnackbarCancelButton = By.Id("snackbarCancelButton");
    private By _bySnackBarTextContent = By.ClassName("snackbar-content");

    // IWebElement elements
    private IWebElement SnackbarCancelButton => WebDriver.FindElement(_bySnackbarCancelButton);
    private IWebElement SnackBarTextContent => WebDriver.FindElement(_bySnackBarTextContent);

    // Methods
    public void ClickSnackbarCancelButton() => ActionsHelper.Click(SnackbarCancelButton);
    public string ReturnTextSnackBarTextContent() => ActionsHelper.ReturnText(SnackBarTextContent, _bySnackBarTextContent);

  }
}
