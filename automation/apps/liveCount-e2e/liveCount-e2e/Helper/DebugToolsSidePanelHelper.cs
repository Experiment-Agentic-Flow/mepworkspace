using liveCount_e2e.Pages.DebugToolsSidePanel;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using OpenQA.Selenium.Support.UI;
using System;

namespace liveCount_e2e.Helper
{
  public class DebugToolsSidePanelHelper
  {
    public string takeoffId = "LCC " + id;
    private static Guid id = Guid.NewGuid();
    private ActionsHelper _actionsHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private DebugToolsSidePanelPage _debugToolsSidePanelPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private WebDriverManager _webDriverManager;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    public DebugToolsSidePanelHelper(WebDriverManager webDriverManager)
    {
      _actionsHelper = new ActionsHelper(webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(webDriverManager);
      _canvasContextMenuPage = new CanvasContextMenuPage(webDriverManager);
      _canvasContextMenuHelper = new CanvasContextMenuHelper(webDriverManager);
      _canvasKeyboardShortcutsHelper = new CanvasKeyboardShortcutsHelper(webDriverManager);
      _debugToolsSidePanelPage = new DebugToolsSidePanelPage(webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(webDriverManager);
      _graphicalTakeoffAnnotationDrawHelper = new GraphicalTakeoffAnnotationDrawHelper(webDriverManager);
      _canvasDrawingDropdownPage = new CanvasDrawingDropdownPage(webDriverManager);
      _canvasLeftHandNavigationToolbarPage = new CanvasLeftHandNavigationToolbarPage(webDriverManager);
      _webDriverManager = webDriverManager;
    }

    public void DrawBasicDisconnectedLinkedAnnotation(string takeoffMode, int[] xyCoords1, int[] xyCoords2)
    {
      LaunchDebugToolsAndSetDrawMode(takeoffMode);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      _canvasKeyboardShortcutsHelper.DisconnectedDefaultKeyboardShortcut();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
    }

    public void DrawBasicLinkedAnnotation(string takeoffMode, PointCoords[] xyPointCoords)
    {
      LaunchDebugToolsAndSetDrawMode(takeoffMode);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
    }

    public void DrawLinked3SegmentLengthWithVerticalContextMenu(string verticalType, string verticalLengthValue, int[] xyCoords, int[] xyCoords1)
    {
      LaunchDebugToolsAndSetDrawMode("Length");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xyCoords[0], xyCoords[1], verticalType);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    public void DrawLinked3SegmentLengthWithVerticalShortCutKey(string verticalLengthValue, int[] xyCoords, int[] xyCoords1)
    {
      LaunchDebugToolsAndSetDrawMode("Length");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasKeyboardShortcutsHelper.ToggleVerticalTakeoffShortcut();
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    public void LaunchDebugToolsAndSetDrawMode(string takeoffMode)
    {
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.ClearTakeoffIdField();
      _debugToolsSidePanelPage.SendKeysTakeoffIdField(takeoffId);
      _debugToolsSidePanelPage.ClickTakeoffModeDropdown();
      _debugToolsSidePanelPage.ClickSpecificRecordTakeoffModeCombobox(takeoffMode);
      _debugToolsSidePanelPage.ClickAddTakeoffButton();
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      EnsureDrawNewIsSelected();
    }

    public void LinkAnnotationToEstimating(string takeoffMode, PointCoords[] xyPointCoords)
    {
      LaunchDebugToolsAndSetDrawMode(takeoffMode);
      _debugToolsSidePanelPage.ClickSelectExistingButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _debugToolsSidePanelPage.ClickLinkExistingAnnotationButton();
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void UnlinkAnnotaton()
    {
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.ClearTakeoffIdField();
      _debugToolsSidePanelPage.SendKeysTakeoffIdField(takeoffId);
      _debugToolsSidePanelPage.ClickSelectTakeoffButton();
      _debugToolsSidePanelPage.ClickUnlinkTakeoffAnnotationButton();
      _debugToolsSidePanelPage.ClickDebugToolsButton();
    }

    public void UpdateTakeoffItemDescription(string itemDescription)
    {
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.ClearTakeoffIdField();
      _debugToolsSidePanelPage.SendKeysTakeoffIdField(takeoffId);
      _debugToolsSidePanelPage.SendKeysDescriptionField(itemDescription);
      _debugToolsSidePanelPage.ClickUpdateDescriptionButton();
      _debugToolsSidePanelPage.ClickDebugToolsButton();
    }

    // pending removal once daily run completes
    //private void SetDebugDrawStateToDefault()
    //{
    //  LaunchDebugToolsAndSetDrawMode("Length");
    //  _debugToolsSidePanelPage.ClickDrawNewButton();
    //  _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
    //}

    public void DrawLinkedLengthWithMultipleAdders
      (
      PointCoords[] DrawCoords1,
      PointCoords[] DrawCoords2,
      PointCoords[] DrawCoords3,
      PointCoords[] DrawCoords4,
      PointCoords[] DrawCoords5
      )
    {
      DrawBasicLinkedAnnotation("Length", DrawCoords1);
      ActivateVerticalTakeoffModeSetValue("adders", "10");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords2);
      ActivateVerticalTakeoffModeSetValue("adders", "10");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords3);
      ActivateVerticalTakeoffModeSetValue("adders", "25");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords4);
      ActivateVerticalTakeoffModeSetValue("adders", "25");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords5);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void ActivateVerticalTakeoffModeSetValue(string elevationType, string elevationValue)
    {
      if (elevationType == "adders")
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "adders");
        _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
        _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(elevationValue);
      }
      else
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "elevation");
        SendKeysToVerticalField(elevationValue);
      }
    }
    public void SendKeysToVerticalField(string verticalLengthValue)
    {
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
    }

    public void DrawLinkedLengthWithElevationChange(string elevationType, PointCoords[] DrawCoords1, PointCoords[] DrawCoords2, PointCoords[] DrawCoords3)
    {
      DrawBasicLinkedAnnotation("Length", DrawCoords1);
      ActivateVerticalTakeoffModeSetValue(elevationType, "10");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords2);
      SendKeysToVerticalField("25");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords3);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawLinkedMultiPageRunAcross2Drawings(PointCoords[] drawing1Coords, PointCoords[] drawing2Coords)
    {
      DrawBasicLinkedAnnotation("Length", drawing1Coords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "multiPage");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawing2Coords);
    }

    public void DrawBasicLinkedIsometricLength()
    {
      PointCoords[] xyPointCoords = {
            new(85, 85),
            new(100, 85),
            new(200, 85),
            new(250, 85),
          };

      DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void EnsureDrawNewIsSelected()
    {
      // Check if Draw New is disabled (which means it's ACTIVE)
      if (!_debugToolsSidePanelPage.IsDrawNewButtonEnabled(maxWaitMs: 1000))
      {
        // Draw New is already active (disabled button = active mode), do nothing
        return;
      }

      // Draw New is enabled (clickable), which means it's INACTIVE
      // Click it to activate Draw New mode
      _debugToolsSidePanelPage.ClickDrawNewButton(maxWaitMs: 1000);

      // Verify: Draw New should now be disabled (active)
      if (_debugToolsSidePanelPage.IsDrawNewButtonEnabled(maxWaitMs: 1000))
      {
        throw new Exception("Failed to activate 'Draw new' mode after clicking the button.");
      }
    }
  }
}
