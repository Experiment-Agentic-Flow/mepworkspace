using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasLeftHandNavigationToolbarPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public CanvasLeftHandNavigationToolbarPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }
    //Elements
    private By _byActualSizeButton = By.Id("canvasToolZoomActualSize");
    private By _byFitToWindowButton = By.Id("canvasToolFitToWindow");
    private By _byLeftHandnavigationToolbar = By.CssSelector("[class=\"side-bar vertical-center\"]");

    // IWebElement elements
    private IWebElement ActualSizeButton => WebDriver.FindElement(_byActualSizeButton);
    private IWebElement FitToWindowButton => WebDriver.FindElement(_byFitToWindowButton);
    private IWebElement LeftHandnavigationToolbar => WebDriver.FindElement(_byLeftHandnavigationToolbar);

    // Methods
    public void ClickActualSizeButton()
    {
      WaitHelper.WaitUntilElementIsVisible(_byLeftHandnavigationToolbar);
      ActionsHelper.Click(ActualSizeButton);
    }
    public void ClickFitToWindowButton()
    {
      WaitHelper.WaitUntilElementIsVisible(_byLeftHandnavigationToolbar);
      ActionsHelper.Click(FitToWindowButton);
    }
  }
}
