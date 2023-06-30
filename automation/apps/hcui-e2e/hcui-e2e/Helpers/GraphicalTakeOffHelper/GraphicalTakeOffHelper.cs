using hcui_e2e.Pages.GraphicalTakeOff;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;

namespace hcui_e2e.Helpers.GraphicalTakeOffHelper
{
  public class GraphicalTakeOffHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private GraphicalTakeOffPage _graphicalTakeOffPage;

    public GraphicalTakeOffHelper(CanvasAnnotationHelper canvasAnnotationHelper, CanvasContextMenuPage canvasContextMenuPage,
      GraphicalTakeOffPage graphicalTakeOffPage)
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _graphicalTakeOffPage = graphicalTakeOffPage;
    }

    public void RightClickXyCoordClickContextMenuOption(int xCoord, int yCoord, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordRightClick(xCoord, yCoord);
      _canvasContextMenuPage.WaitForVisibilityOfCanvasContextMenu();

      switch (menuOption)
      {
        case "commit":
          _graphicalTakeOffPage.ClickCommitContextMenu();
          break;

        case "cancel":
          _canvasContextMenuPage.ClickCancelRunContextMenu();
          break;

        case "undo":
          _canvasContextMenuPage.ClickUndoContextMenu();
          break;

        default:
          break;
      }
    }
  }
}
