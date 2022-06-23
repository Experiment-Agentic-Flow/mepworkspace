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
    public void ClickLeftSidePanelToolbarButton(string viewButton)
    {
    switch (viewButton)
    {
      case "ActualSize":
          ActionsHelper.IsElementVisible(_actualSizeButton);
          ActionsHelper.Click(actualSizeButton);
      break;

      case "FitToWindow":
          ActionsHelper.IsElementVisible(_fitToWindowButton);
          ActionsHelper.Click(fitToWindowButton);
      break;

      default:
       Console.WriteLine("View Button is invalid !!!" + viewButton);
      break;
      }
    }
  }
}
