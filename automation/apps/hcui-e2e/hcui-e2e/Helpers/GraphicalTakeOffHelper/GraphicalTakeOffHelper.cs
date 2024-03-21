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
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private WaitHelper _waitHelper;
    private Spinners _spinners;

    public GraphicalTakeOffHelper(CanvasAnnotationHelper canvasAnnotationHelper, CanvasContextMenuHelper canvasContextMenuHelper, CanvasContextMenuPage canvasContextMenuPage,
      GraphicalTakeOffPage graphicalTakeOffPage, WaitHelper waitHelper, Spinners spinners)
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _waitHelper = waitHelper;
      _spinners = spinners;
    }

    public void CancelDeleteAnnotation(int xCoord, int yCoord, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(xCoord, yCoord);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xCoord, yCoord, menuOption);
      _graphicalTakeOffPage.WaitForDeleteTakeoffItemDialogToBeVisible();
      _graphicalTakeOffPage.WaitForDeleteAnnotationButtonToBeVisible();
      _graphicalTakeOffPage.ClickCancelDeleteAnnotation();
    }
    public void CombineWindows()
    {
      _graphicalTakeOffPage.ClickCombineWindowsButton();
      _spinners.WaitForBigBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void DeleteAnnotationWithShiftDelete(int[] xyCoords)
    {
      _canvasAnnotationHelper.DeleteAnnotationWithShiftDelete(xyCoords);
      _graphicalTakeOffPage.WaitForDeleteTakeoffItemDialogToBeVisible();
      _graphicalTakeOffPage.WaitForDeleteAnnotationButtonToBeVisible();
      _graphicalTakeOffPage.ClickDeleteAnnotation();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void DeleteAnnotationFromContextMenu(int xCoord, int yCoord, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(xCoord, yCoord);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xCoord, yCoord, menuOption);
      _graphicalTakeOffPage.WaitForDeleteTakeoffItemDialogToBeVisible();
      _graphicalTakeOffPage.WaitForDeleteAnnotationButtonToBeVisible();
      _graphicalTakeOffPage.ClickDeleteAnnotation();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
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
