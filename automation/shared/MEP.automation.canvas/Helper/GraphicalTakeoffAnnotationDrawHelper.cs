using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System;
using System.Threading;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAnnotationDrawHelper
    {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;

    public GraphicalTakeoffAnnotationDrawHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _canvasContextMenuHelper = new CanvasContextMenuHelper(_webDriverManager);
      _canvasKeyboardShortcutsHelper = new CanvasKeyboardShortcutsHelper(_webDriverManager);
    }

    public void DrawAnyBasicAnnotation(string annotationType, string drawType, int[] xyCoords)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar(annotationType);

      switch (drawType)
      {
        case "Click":
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
        break;

        case "ClickAndDrag":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
        break;

        default:
          Console.WriteLine("Draw Type is invalid !!!" + drawType);
        break;
      }
    }
    public void EndRunViaEnterKey()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions
        .KeyDown(Keys.Enter)
        .Perform();
    }

    public void DrawUnlinked3SegmentLengthWithVerticalShortCutKey(string verticalLengthValue, int[] xyCoords, int[] xyCoords1)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasKeyboardShortcutsHelper.ToggleVerticalTakeoffShortcut();
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    public void DrawUnlinked3SegmentLengthWithAddersContextMenu(string verticalLengthValue, int[] xyCoords, int[] xyCoords1)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xyCoords[0], xyCoords[1], "adders");
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    public void DrawUnlinked3SegmentLengthWithElevationContextMenu(string verticalLengthValue, int[] xyCoords, int[] xyCoords1)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xyCoords[0], xyCoords[1], "elevation");
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }
  }
}
