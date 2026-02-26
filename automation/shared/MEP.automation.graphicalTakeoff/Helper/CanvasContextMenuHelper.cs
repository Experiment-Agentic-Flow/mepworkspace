using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using MEP.automation.graphicalTakeoff.TestData;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasContextMenuHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private WebDriverManager _webDriverManager;

    public CanvasContextMenuHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _canvasContextMenuPage = new CanvasContextMenuPage(_webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
    }

    public void LaunchContextMenu(int xCoord, int yCoord)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(xCoord, yCoord);
      _canvasContextMenuPage.WaitForVisibilityOfCanvasContextMenu();
    }

    public void RightClickXyCoordClickContextMenuOption(PointCoords[] pointCoords, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(pointCoords);
      SelectMenuOption(menuOption);
    }

    public void RightClickXyCoordFromTopLeftClickContextMenuOption(int xCoord, int yCoord, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(xCoord, yCoord);
      SelectMenuOption(menuOption);
    }

    private void SelectMenuOption(string menuOption)
    {
      _canvasContextMenuPage.WaitForVisibilityOfCanvasContextMenu();

      switch (menuOption)
      {
        case "adders":
          _canvasContextMenuPage.ClickAddersContextMenu();
          break;

        case "addPoint":
          _canvasContextMenuPage.ClickAddPointContextMenu();
          break;

        case "addToRun":
          _canvasContextMenuPage.ClickAddToRunContextMenu();
          break;

        case "cancel":
          _canvasContextMenuPage.ClickCancelRunContextMenu();
          break;

        case "copy":
          _canvasContextMenuPage.ClickCopyContextMenu();
          break;

        case "delete":
          _canvasContextMenuPage.ClickDeleteContextMenu();
          break;

        case "elevation":
          _canvasContextMenuPage.ClickElevationContextMenu();
          break;

        case "merge":
          _canvasContextMenuPage.ClickMergeContextMenu();
          break;

        case "paste":
          _canvasContextMenuPage.ClickPasteContextMenu();
          break;

        case "split":
          _canvasContextMenuPage.ClickSplitContextMenu();
          break;

        case "undo":
          _canvasContextMenuPage.ClickUndoContextMenu();
          break;

        case "multiPage":
          _canvasContextMenuPage.ClickMultiPageContextMenu();
          break;

        case "lock":
          _canvasContextMenuPage.ClickLockContextMenu();
          break;

        case "commit":
          _canvasContextMenuPage.ClickCommitContextMenu();
          break;

        case "findInMeasurementSummary":
          _canvasContextMenuPage.ClickFindInMeasurementSummaryContextMenu();
          break;

        case "linkToEstimating":
          _canvasContextMenuPage.ClickLinkToEstimatingContextMenu();
          break;

        case "setAsEndPoint":
          _canvasContextMenuPage.ClickSetAsEndPointContextMenu();
          break;

        case "connectToEndPoint":
          _canvasContextMenuPage.ClickConnectToEndPointContextMenu();
          break;

        default:
          break;
      }
    }
  }
}
