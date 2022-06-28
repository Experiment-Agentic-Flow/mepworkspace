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

    // IWebElement elements
    private IWebElement actualSizeButton => WebDriver.FindElement(By.Id("canvasToolZoomActualSize"));
    private IWebElement fitToWindowButton => WebDriver.FindElement(By.Id("canvasToolFitToWindow"));

    // Methods
    public void ClickActualSizeButton() => ActionsHelper.Click(actualSizeButton);
    public void ClickFitToWindowButton() => ActionsHelper.Click(fitToWindowButton);
  }
}
