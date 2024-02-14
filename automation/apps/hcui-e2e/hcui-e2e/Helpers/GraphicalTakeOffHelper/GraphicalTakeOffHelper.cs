using hcui_e2e.Pages.GraphicalTakeOff;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;

namespace hcui_e2e.Helpers.GraphicalTakeOffHelper
{
  public class GraphicalTakeOffHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private WaitHelper _waitHelper;
    private Spinners _spinners;

    public GraphicalTakeOffHelper(CanvasAnnotationHelper canvasAnnotationHelper, CanvasContextMenuPage canvasContextMenuPage,
      GraphicalTakeOffPage graphicalTakeOffPage, WaitHelper waitHelper, Spinners spinners)
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _waitHelper = waitHelper;
      _spinners = spinners;
    }

    public void CombineWindows()
    {
      _graphicalTakeOffPage.ClickCombineWindowsButton();
      _spinners.WaitForBigBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void RightClickMenuOptionsInTheCanvas(int xCoord, int yCoord, string menuOption)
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

    public void SeparateWindows()
    {
      _graphicalTakeOffPage.ClickSeparateWindowsButton();
      _waitHelper.PowerNap("large");
    }
  }
}
