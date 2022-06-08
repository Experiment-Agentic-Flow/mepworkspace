using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffSidePanelToolbarPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffSidePanelToolbarPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }
    //Elements
    public IWebElement ActualSizeButton => WebDriver.FindElement(By.Id("canvasToolZoomActualSize"));
    private IWebElement FitToWindowButton => WebDriver.FindElement(By.Id("canvasToolFitToWindow"));


    //Methods
    public void ClickLeftSidePanelToolbarButton(string button)
    {
    switch (button)
    {
      case "ActualSize":
       ActionsHelper.Click(ActualSizeButton);
      break;

      case "FitToWindow":
       ActionsHelper.Click(FitToWindowButton);
      break;

      default:
       Console.WriteLine("Annotation Type is invalid !!!" + button);
      break;
      }
    }
  }
}
