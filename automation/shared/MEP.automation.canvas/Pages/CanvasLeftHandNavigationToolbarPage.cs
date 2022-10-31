using MEP.automation.core;
using OpenQA.Selenium;
using System.Threading;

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
      Thread.Sleep(3000); // until HON-18031 will be resoved
      // WaitHelper.WaitUntilElementIsVisible(_byLeftHandnavigationToolbar); - Daniel (on my computer is not work this method)
      ActionsHelper.Click(ActualSizeButton);
    }
    public void ClickFitToWindowButton()
    {
      WaitHelper.WaitUntilElementIsVisible(_byLeftHandnavigationToolbar); 
      ActionsHelper.Click(FitToWindowButton);
    }
  }
}
