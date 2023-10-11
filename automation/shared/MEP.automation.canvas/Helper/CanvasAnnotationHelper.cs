using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasAnnotationHelper
  {
    private WebDriverManager _webDriverManager;
    private readonly Actions _actions;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;

    public CanvasAnnotationHelper(WebDriverManager WebDriverManager) 
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
      _canvasKeyboardShortcutsHelper = new CanvasKeyboardShortcutsHelper(_webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void MoveMouseToXYCoordsLeftClick(int[] xyCoords)
    {
      _actions.Reset();
      //Actions actions = new Actions(_webDriverManager.WebDriver);
      for (int i = 0; i < xyCoords.Length; i += 2)
      {
        _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[i], xyCoords[i + 1]).Click().Build();
      }

      _actions.Perform();
    }

    public void MoveMouseToXYCoordsDoubleLeftClick(int xCoord, int yCoord)
    {
      _actions.Reset();
      //Actions actions = new Actions(_webDriverManager.WebDriver);
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xCoord, yCoord).DoubleClick().Perform();
    }

    public void ClickAndDragMouseFromOneLocationToAnother(int[] xyCoords)
    {
      _actions.Reset();
      //Actions actions = new Actions(_webDriverManager.WebDriver);
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[0], xyCoords[1]).ClickAndHold().MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[2], xyCoords[3]).Release().Perform();
    }

    public void MoveMouseToXYCoordRightClick(int xCoord, int yCoord)
    {
      _actions.Reset();
      //Actions actions = new Actions(_webDriverManager.WebDriver);
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xCoord, yCoord).ContextClick().Perform();
    }

    public void MoveMouseToXYCoordsShiftLeftClick(int[] xyCoords)
    {
      _actions.Reset();
      //Actions actions = new Actions(_webDriverManager.WebDriver);
      _canvasKeyboardShortcutsHelper.UncountDefaultShortcutKeyDown();

      for (int i = 0; i < xyCoords.Length; i += 2)
      {
        _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[i], xyCoords[i + 1]).Click();
 
      }
      _actions.Perform();
      _canvasKeyboardShortcutsHelper.UncountDefaultShortcutKeyUp();
    }
    public void DeleteAnnotationWithDelete(int[] xyCoords)
    {
      _actions.Reset();
      //Actions actions = new Actions(_webDriverManager.WebDriver);
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[0], xyCoords[1]).SendKeys(Keys.Delete).Perform();
    }

    public void DeleteAnnotationWithShiftDelete(int[] xyCoords)
    {
      _actions.Reset();
      //Actions actions = new Actions(_webDriverManager.WebDriver);
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[0], xyCoords[1]).KeyDown(Keys.Shift).SendKeys(Keys.Delete).Perform();
    }
  }
}
