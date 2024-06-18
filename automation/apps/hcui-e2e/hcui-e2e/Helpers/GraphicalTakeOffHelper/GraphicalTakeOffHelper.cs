using hcui_e2e.Pages.GraphicalTakeOff;
using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;

namespace hcui_e2e.Helpers.GraphicalTakeOffHelper
{
  public class GraphicalTakeOffHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private NavigationHelper _navigationHelper;
    private WaitHelper _waitHelper;
    private Spinners _spinners;
    private CanvasCoordinates canvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];

    //private int[] xyCoords = { 200, 200, 400, 400 };
    private int[] xyCoords = { -725, -205, -525, -5 };

    public GraphicalTakeOffHelper(CanvasAnnotationHelper canvasAnnotationHelper, CanvasContextMenuHelper canvasContextMenuHelper,
    CanvasContextMenuPage canvasContextMenuPage, CanvasSetupHelper canvasSetupHelper, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    GraphicalTakeOffPage graphicalTakeOffPage, NavigationHelper navigationHelper, WaitHelper waitHelper, Spinners spinners)
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _navigationHelper = navigationHelper;
      _waitHelper = waitHelper;
      _spinners = spinners;
    }

    public void CancelDeleteAnnotation(int xCoord, int yCoord, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(xCoord, yCoord);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xCoord, yCoord, menuOption);
      _graphicalTakeOffPage.WaitForDeleteAnnotationDialogToBeVisible();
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
      _graphicalTakeOffPage.WaitForDeleteAnnotationDialogToBeVisible();
      _graphicalTakeOffPage.WaitForDeleteAnnotationButtonToBeVisible();
      _graphicalTakeOffPage.ClickDeleteAnnotation();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void DeleteAnnotationFromContextMenu(int xCoord, int yCoord, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(xCoord, yCoord);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xCoord, yCoord, menuOption);
      _graphicalTakeOffPage.WaitForDeleteAnnotationDialogToBeVisible();
      _graphicalTakeOffPage.WaitForDeleteAnnotationButtonToBeVisible();
      _graphicalTakeOffPage.ClickDeleteAnnotation();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void NavigateToPrimaryApplicationWindow()
    {
      _navigationHelper.SwitchBowserTabs(0);
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void NavigateToPrimaryDrawingWindow()
    {
      _navigationHelper.SwitchBowserTabs(1);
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

        case "delete":
          _canvasContextMenuPage.ClickDeleteContextMenu();
          break;

        default:
          break;
      }
    }

    public void SelectMeasureTypeAndCommitInCanvas(bool navigateToPrimaryDrawingWindow = false)
    {
      if (navigateToPrimaryDrawingWindow)
      {
        NavigateToPrimaryDrawingWindow();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      }
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void SeparateWindows()
    {
      _graphicalTakeOffPage.ClickSeparateWindowsButton();
      _waitHelper.PowerNap("large");
    }
  }
}
