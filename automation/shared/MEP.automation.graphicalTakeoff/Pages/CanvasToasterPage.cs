using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasToasterPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasToasterPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byToasterMessageBox = By.CssSelector("[class= \"dx-toast-message\"]");

    #endregion By Locators

    #region Methods

    public string ReturnTextToasterMessageBox()
    {
      var greenToasterMessage = ActionsHelper.ReturnText(_byToasterMessageBox);
      return greenToasterMessage;
    }

    public void WaitForInvisibilityOfToasterMessageBox() => WaitHelper.WaitUntilElementIsInvisible(_byToasterMessageBox);

    public void WaitForVisibilityOfToasterMessageBox() => WaitHelper.WaitUntilElementIsVisible(_byToasterMessageBox);

    #endregion Methods
  }
}
