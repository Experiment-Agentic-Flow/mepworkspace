using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasAnnotationHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;

    public CanvasAnnotationHelper(WebDriverManager WebDriverManager) 
    {
      _webDriverManager = WebDriverManager;
      _canvasKeyboardShortcutsHelper = new CanvasKeyboardShortcutsHelper(_webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void MoveMouseToXYCoordsLeftClick(int[] xyCoords)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      for (int i = 0; i < xyCoords.Length; i += 2)
      {
        actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, xyCoords[i], xyCoords[i + 1]).Click().Build();
      }

      actions.Perform();
    }

    public void MoveMouseToXYCoordsDoubleLeftClick(int xCoord, int yCoord)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, xCoord, yCoord).DoubleClick().Perform();
    }

    public void ClickAndDragMouseFromOneLocationToAnother(int[] xyCoords)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
       actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, xyCoords[0], xyCoords[1]).ClickAndHold()
         .MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, xyCoords[2], xyCoords[3]).Release().Perform();
    }

    public void MoveMouseToXYCoordRightClick(int xCoord, int yCoord)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, xCoord, yCoord).ContextClick().Perform();
    }

    public void MoveMouseToXYCoordsShiftLeftClick(int[] xyCoords)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      _canvasKeyboardShortcutsHelper.UncountDefaultShortcutKeyDown();

      for (int i = 0; i < xyCoords.Length; i += 2)
      {
        actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, xyCoords[i], xyCoords[i + 1]).Click();
 
      }
      actions.Perform();
      _canvasKeyboardShortcutsHelper.UncountDefaultShortcutKeyUp();
    }
    public void DeleteAnnotationWithDelete(int[] xyCoords)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, xyCoords[0], xyCoords[1]).SendKeys(Keys.Delete).Perform();
    }

    public void DeleteAnnotationWithShiftDelete(int[] xyCoords)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, xyCoords[0], xyCoords[1]).KeyDown(Keys.Shift).SendKeys(Keys.Delete).Perform();
    }
  }
}
