using MEP.automation.core;
using MEP.automation.core.Extensions;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasAnnotationHelper
  {
    private readonly Actions _actions;
    private readonly WaitHelper _waitHelper;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private WebDriverManager _webDriverManager;

    public CanvasAnnotationHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
      _canvasKeyboardShortcutsHelper = new CanvasKeyboardShortcutsHelper(_webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public void ClickAndDragMouseFromOneLocationToAnother(int[] xyCoords)
    {
      //wait to be saved drawed annotations
      _waitHelper.PowerNap("large");

      _actions.Reset();
      _actions
        .MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[0], xyCoords[1])
        .ClickAndHold()
        .MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[2], xyCoords[3])
        .Release()
        .Perform();

      // wait to be saved annotations after moving
      _waitHelper.PowerNap("large");
    }

    public void ClickAndDragMouseFromTopLeftLocationToAnother(RectangleCoords xyRectCoords)
    {
      //wait to be saved drawed annotations
      _waitHelper.PowerNap("large");

      _actions.Reset();
      _actions
        .MoveToElementFromTopLeft(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyRectCoords.Left, xyRectCoords.Top)
        .ClickAndHold()
        .MoveToElementFromTopLeft(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyRectCoords.Right, xyRectCoords.Bottom)
        .Release()
        .Perform();

      // wait to be saved annotations after moving
      _waitHelper.PowerNap("large");
    }

    public void DeleteAnnotationWithDelete(int[] xyCoords)
    {
      _actions.Reset();
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[0], xyCoords[1]).SendKeys(Keys.Delete).Perform();
    }

    public void DeleteAnnotationWithDelete(PointCoords point)
    {
      _actions.Reset();
      _actions.MoveToElementFromTopLeft(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), point.X, point.Y).SendKeys(Keys.Delete).Perform();
    }

    public void DeleteAnnotationWithShiftDelete(int[] xyCoords)
    {
      _actions.Reset();
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[0], xyCoords[1]).KeyDown(Keys.Shift).SendKeys(Keys.Delete).Perform();
    }

    public void DeleteAnnotationWithShiftDelete(PointCoords point)
    {
      _actions.Reset();
      _actions.MoveToElementFromTopLeft(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), point.X, point.Y).KeyDown(Keys.Shift).SendKeys(Keys.Delete).Perform();

      _actions.Perform();
    }

    public void LaunchCanvasKeyboardShortCutList()
    {
      _actions.Reset();
      _actions.KeyDown(Keys.Shift).SendKeys("?").KeyUp(Keys.Shift).Perform();
    }

    public void MoveMouseToXYCoordFromTopLeftRightClick(int xCoord, int yCoord)
    {
      _actions.Reset();
      _actions.MoveToElementFromTopLeft(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xCoord, yCoord).ContextClick().Perform();
    }

    public void MoveMouseToXYCoordFromTopLeftRightClick(PointCoords[] points)
    {
      _actions.Reset();
      foreach (PointCoords point in points)
      {
        _actions.MoveToElementFromTopLeft(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), point.X, point.Y).ContextClick().Build();
      }

      _actions.Perform();
    }

    public void MoveMouseToXYCoordRightClick(int xCoord, int yCoord)
    {
      _actions.Reset();
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xCoord, yCoord).ContextClick().Perform();
    }

    public void MoveMouseToXYCoordsDoubleLeftClick(int xCoord, int yCoord)
    {
      _actions.Reset();
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xCoord, yCoord).DoubleClick().Perform();
    }

    public void MoveMouseToXYCoordsFromTopLeftClick(PointCoords[] points)
    {
      _actions.Reset();
      foreach (PointCoords point in points)
      {
        _actions.MoveToElementFromTopLeft(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), point.X, point.Y).Click().Build();
      }

      _actions.Perform();
    }

    public void MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(int xCoord, int yCoord)
    {
      _actions.Reset();
      _actions.MoveToElementFromTopLeft(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xCoord, yCoord).DoubleClick().Perform();
    }

    public void MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(PointCoords[] point)
    {
      _actions.Reset();
      foreach (PointCoords pointCoords in point)
      {
        _actions.MoveToElementFromTopLeft(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), pointCoords.X, pointCoords.Y).DoubleClick().Build();
      }

      _actions.Perform();
    }

    public void MoveMouseToXYCoordsLeftClick(int[] xyCoords)
    {
      _actions.Reset();
      for (int i = 0; i < xyCoords.Length; i += 2)
      {
        _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[i], xyCoords[i + 1]).Click().Build();
      }

      _actions.Perform();
    }

    public void MoveMouseToXYCoordsShiftLeftClick(int[] xyCoords)
    {
      _actions.Reset();
      _canvasKeyboardShortcutsHelper.UncountDefaultShortcutKeyDown();

      for (int i = 0; i < xyCoords.Length; i += 2)
      {
        _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), xyCoords[i], xyCoords[i + 1]).Click();
      }
      _actions.Perform();
      _canvasKeyboardShortcutsHelper.UncountDefaultShortcutKeyUp();
    }
    public void MoveMouseForBends(PointCoords[] points)
    {
      _actions.Reset();
      foreach (PointCoords point in points)
      {
        _actions.MoveToElementWithBends(_graphicalTakeoffAnnotationPage.AnnotationCanvas(), point.X, point.Y,150).Click().Build();
      }

      _actions.Perform();
    }
  }
}
