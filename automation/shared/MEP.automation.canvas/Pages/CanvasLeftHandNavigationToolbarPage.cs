using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasLeftHandNavigationToolbarPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasLeftHandNavigationToolbarPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    // By Elements
    private By _actualSizeButton = By.Id("canvasToolZoomActualSize");
    private By _fitToWindowButton = By.Id("canvasToolFitToWindow");

    // IWebElement elements
    private IWebElement actualSizeButton => WebDriver.FindElement(_actualSizeButton);
    private IWebElement fitToWindowButton => WebDriver.FindElement(_fitToWindowButton);

    // Methods
    public void ClickLeftSidePanelToolbarButton(string button)
    {
    switch (button)
    {
      case "ActualSize":
       ActionsHelper.Click(actualSizeButton);
      break;

      case "FitToWindow":
       ActionsHelper.Click(fitToWindowButton);
      break;

      default:
       Console.WriteLine("Annotation Type is invalid !!!" + button);
      break;
      }
    }
  }
}
