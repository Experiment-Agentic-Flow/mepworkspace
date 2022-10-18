using MEP.automation.core;
using liveCount_e2e.Pages.DebugToolsSidePanel;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using System;

namespace liveCount_e2e.Helper
{
  public class DebugToolsSidePanelHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private DebugToolsSidePanelPage _debugToolsSidePanelPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;

    static Guid id = Guid.NewGuid();
    public string takeoffId = "LCC " + id;

    public DebugToolsSidePanelHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(webDriverManager);
      _canvasContextMenuHelper = new CanvasContextMenuHelper(webDriverManager);
      _canvasKeyboardShortcutsHelper = new CanvasKeyboardShortcutsHelper(webDriverManager);
      _debugToolsSidePanelPage = new DebugToolsSidePanelPage(webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(webDriverManager);
    }

    public void LaunchDebugToolsAndSetDrawMode(string takeoffMode)
    {
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.SendKeysTakeoffIdField(takeoffId);
      _debugToolsSidePanelPage.ClickTakeoffModeDropdown();
      _debugToolsSidePanelPage.ClickSpecificRecordTakeoffModeCombobox(takeoffMode);
      _debugToolsSidePanelPage.ClickAddTakeoffButton();
      _debugToolsSidePanelPage.ClickDebugToolsButton();
    }

    public void DrawBasicLinkedAnnotation(string takeoffMode, int[] xyCoords)
    {
      LaunchDebugToolsAndSetDrawMode(takeoffMode);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    public void DrawLinked3SegmentLengthWithVerticalContextMenu(string verticalType, string verticalLengthValue, int[] xyCoords, int[] xyCoords1)
    {
      LaunchDebugToolsAndSetDrawMode("Length");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xyCoords[0], xyCoords[1], verticalType);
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

  }
}
