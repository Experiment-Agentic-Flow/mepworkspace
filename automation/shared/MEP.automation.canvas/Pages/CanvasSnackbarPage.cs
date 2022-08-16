using MEP.automation.core;
using MEP.automation.core.Pages;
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

    // IWebElement elements
    private IWebElement SnackbarCancelButton => WebDriver.FindElement(_bySnackbarCancelButton);

    // Methods
    public void ClickSnackbarCancelButton() => ActionsHelper.Click(SnackbarCancelButton);

  }
}
