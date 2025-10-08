using liveCount_e2e.Pages.DebugToolsSidePanel;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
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
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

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
      _waitHelper = new WaitHelper(webDriverManager);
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
      _waitHelper.PowerNap("medium");
      _canvasKeyboardShortcutsHelper.ToggleVerticalTakeoffShortcut();
      _waitHelper.PowerNap("medium");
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
      _waitHelper.PowerNap("large");
    }

    public void LinkAnnotationToEstimating(string takeoffMode, PointCoords[] xyPointCoords)
    {
      LaunchDebugToolsAndSetDrawMode(takeoffMode);
      _debugToolsSidePanelPage.ClickSelectExistingButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _debugToolsSidePanelPage.ClickLinkExistingAnnotationButton();
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      SetDebugDrawStateToDefault();
    }

    public void UnlinkAnnotaton()
    {
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.ClearTakeoffIdField();
      _debugToolsSidePanelPage.SendKeysTakeoffIdField(takeoffId);
      _debugToolsSidePanelPage.ClickSelectTakeoffButton();
      _debugToolsSidePanelPage.ClickUnlinkTakeoffAnnotationButton();
      _waitHelper.PowerNap("medium");
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _waitHelper.PowerNap("large");
    }

    public void UpdateTakeoffItemDescription(string itemDescription)
    {
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.ClearTakeoffIdField();
      _debugToolsSidePanelPage.SendKeysTakeoffIdField(takeoffId);
      _debugToolsSidePanelPage.SendKeysDescriptionField(itemDescription);
      _debugToolsSidePanelPage.ClickUpdateDescriptionButton();
      _waitHelper.PowerNap("large");
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _waitHelper.PowerNap("large");
    }

    private void SetDebugDrawStateToDefault()
    {
      LaunchDebugToolsAndSetDrawMode("Length");
      _debugToolsSidePanelPage.ClickDrawNewButton();
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
    }
  }
}
