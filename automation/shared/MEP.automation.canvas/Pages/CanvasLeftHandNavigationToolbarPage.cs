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

    // Methods
    public void ClickActualSizeButton()
    {
      ActionsHelper.Click(_byActualSizeButton);
    }
    public void ClickFitToWindowButton()
    {
      ActionsHelper.Click(_byFitToWindowButton);
    }
  }
}
