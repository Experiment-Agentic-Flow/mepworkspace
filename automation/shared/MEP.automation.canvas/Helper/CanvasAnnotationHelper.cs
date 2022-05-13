using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System;
using System.Collections.Generic;
using System.Text;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasAnnotationHelper
  {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffAnnotationPage _canvasAnnotationPage;

    public CanvasAnnotationHelper(WebDriverManager WebDriverManager) 
    {
      _webDriverManager = WebDriverManager;
      _canvasAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void MoveMouseToXYCoordsLeftClick(int[] xCoords, int[] yCoords)
    {
      for (var i = 0; i < xCoords.Length; i++)
      {
        Actions actions = new Actions(_webDriverManager.WebDriver);
        actions.MoveToElement(_canvasAnnotationPage.AnnotationCanvas, xCoords[i], yCoords[i]).Click().Perform();
      }
    }
    public void ClickAndDragMouseFromOneLocationToAnother(int xStart, int xEnd, int yStart, int yEnd)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(_canvasAnnotationPage.AnnotationCanvas, xStart, yStart).ClickAndHold().Perform();
      actions.MoveToElement(_canvasAnnotationPage.AnnotationCanvas, xEnd, yEnd).Perform();
    }

  }
}
