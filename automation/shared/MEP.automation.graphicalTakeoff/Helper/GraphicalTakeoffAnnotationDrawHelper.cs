using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAnnotationDrawHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffAnnotationDrawHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _canvasContextMenuHelper = new CanvasContextMenuHelper(_webDriverManager);
      _canvasKeyboardShortcutsHelper = new CanvasKeyboardShortcutsHelper(_webDriverManager);
      _graphicalTakeoffAnnotationSidePanelPage = new GraphicalTakeoffAnnotationSidePanelPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public void DrawAnyBasicAnnotationPoints(string annotationType, PointCoords[] xyPointCoords)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar(annotationType);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
    }

    public void DrawAnyBasicAnnotationRectangle(string annotationType, RectangleCoords xyRectCoords)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar(annotationType);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRectCoords);
    }

    [Obsolete("Use DrawAnyBasicAnnotationPoints and DrawAnyBasicAnnotationRectangle with PointCoords and RectangleCoords to draw with coords from top left instead of center.")]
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

    public void DrawBasicDisconnectedUnlinkedLength(int[] xyCoords1, int[] xyCoords2)
    {
      DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords1);
      _canvasKeyboardShortcutsHelper.DisconnectedDefaultKeyboardShortcut();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
    }

    public void DrawUnlinked3SegmentLengthWithAddersContextMenu(string verticalLengthValue, int[] xyCoords, int[] xyCoords1)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xyCoords[0], xyCoords[1], "adders");
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    public void DrawUnlinked3SegmentLengthWithElevationContextMenu(string verticalLengthValue, int[] xyCoords, int[] xyCoords1)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xyCoords[0], xyCoords[1], "elevation");
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    public void DrawUnlinked3SegmentLengthWithVerticalShortCutKey(string verticalLengthValue, int[] xyCoords, int[] xyCoords1)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("medium");
      _canvasKeyboardShortcutsHelper.ToggleVerticalTakeoffShortcut();
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    public void EndRunViaEnterKey()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions
        .KeyDown(Keys.Enter)
        .Perform();
    }

    public void EnterNoteTextCanvasAnnotation(string noteText)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions
        .SendKeys(noteText)
        .Perform();
    }

    public void SelectEditStyleByNameFromDropdown()
    {
      _graphicalTakeoffAnnotationPage.ClickStyleDropdownToolbar();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleFilter();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysStyleFilter("_EditNameStyle");
      _graphicalTakeoffAnnotationPage.ClickSpecificRecordStyleComboBox("_EditNameStyle");
    }
  }
}
