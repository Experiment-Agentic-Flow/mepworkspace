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

    // By Elements
    private By _byToasterMessageBox = By.CssSelector("[class= \"dx-toast-message\"]");

    // IWebElement elements
    private IWebElement ToasterMessageBox => WebDriver.FindElement(_byToasterMessageBox);

    // Methods
    public string ReturnTextToasterMessageBox()
    {
      var greenToasterMessage = ActionsHelper.ReturnText(ToasterMessageBox, _byToasterMessageBox);
      return greenToasterMessage;
    }
    public void WaitForVisibilityOfToasterMessageBox() => WaitHelper.WaitUntilElementIsVisible(_byToasterMessageBox);
    public void WaitForInvisibilityOfToasterMessageBox() => WaitHelper.WaitUntilElementIsInvisible(_byToasterMessageBox);
  }
}

