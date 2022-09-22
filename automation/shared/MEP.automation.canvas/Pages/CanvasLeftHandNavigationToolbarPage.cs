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

    // IWebElement elements
    private IWebElement actualSizeButton => WebDriver.FindElement(By.Id("canvasToolZoomActualSize"));
    private IWebElement fitToWindowButton => WebDriver.FindElement(By.Id("canvasToolFitToWindow"));

    // Methods - the Thread.Sleep it is provisional until the HON-18031 task is completed.
    public void ClickActualSizeButton()
    {
      Thread.Sleep(3000);
      ActionsHelper.Click(actualSizeButton);
    }
    public void ClickFitToWindowButton()
    {
      Thread.Sleep(3000);
      ActionsHelper.Click(fitToWindowButton);
    }
  }
}
