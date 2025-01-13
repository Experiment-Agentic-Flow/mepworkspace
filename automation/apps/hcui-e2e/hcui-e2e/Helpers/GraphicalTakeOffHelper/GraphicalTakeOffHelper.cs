using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.GraphicalTakeOff;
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
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private ContentSearchPage _contentSearchPage;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private NavigationHelper _navigationHelper;
    private WaitHelper _waitHelper;
    private Spinners _spinners;
    private CanvasCoordinates canvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];

    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    private PointCoords[] drawingPointsCoords = { new(207, 200), new(407, 400) };
    private PointCoords[] drawingPoints3Coords = { new(207, 200), new(407, 400), new(407, 600) };
    private PointCoords[] singlePointCoordsSelection = { new(407, 400) };

    public GraphicalTakeOffHelper(AuditTrailPage auditTrailPage, CanvasAnnotationHelper canvasAnnotationHelper, CanvasContextMenuHelper canvasContextMenuHelper,
    CanvasContextMenuPage canvasContextMenuPage, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage, ContentSearchPage contentSearchPage,
    GraphicalTakeOffPage graphicalTakeOffPage, GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage, NavigationHelper navigationHelper, WaitHelper waitHelper, Spinners spinners)
    {
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _contentSearchPage = contentSearchPage;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _navigationHelper = navigationHelper;
      _waitHelper = waitHelper;
      _spinners = spinners;
    }

    public void CancelDeleteAnnotation(PointCoords[] singlePointCoordsSelection, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(singlePointCoordsSelection);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(singlePointCoordsSelection, menuOption);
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

    public void DeleteAnnotationWithShiftDelete(PointCoords pointCoords)
    {
      _canvasAnnotationHelper.DeleteAnnotationWithShiftDelete(pointCoords);

      _graphicalTakeOffPage.WaitForDeleteAnnotationDialogToBeVisible();
      _graphicalTakeOffPage.WaitForDeleteAnnotationButtonToBeVisible();
      _graphicalTakeOffPage.IsCancelDeleteAnnotationButtonEnabled();
      if (_graphicalTakeOffPage.IsDeleteAnnotationButtonEnabled())
      {
        _graphicalTakeOffPage.ClickDeleteAnnotation();
      }
      _graphicalTakeOffPage.WaitForDeleteAnnotationDialogToBeInvisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void DeleteAnnotationFromContextMenu(PointCoords[] singlePointCoordsSelection, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(singlePointCoordsSelection);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(singlePointCoordsSelection, menuOption);
      _graphicalTakeOffPage.WaitForDeleteAnnotationDialogToBeVisible();
      _graphicalTakeOffPage.WaitForDeleteAnnotationButtonToBeVisible();
      _graphicalTakeOffPage.IsCancelDeleteAnnotationButtonEnabled();
      if (_graphicalTakeOffPage.IsDeleteAnnotationButtonEnabled())
      {
        _graphicalTakeOffPage.ClickDeleteAnnotation();
      }
      _graphicalTakeOffPage.WaitForDeleteAnnotationDialogToBeInvisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void IncludeOrExcludePointOrSegment(PointCoords[] selectPointCoords)
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[15].Message);
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
    }

    public void NavigateToPrimaryApplicationWindow()
    {
      _navigationHelper.SwitchBowserTabs(0);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinners.WaitForBackgroundSpinnerToBeInvisible();
    }

    public void NavigateToPrimaryDrawingWindow()
    {
      _navigationHelper.SwitchBowserTabs(1);
    }

    public void RightClickMenuOptionsInTheCanvas(PointCoords[] singlePointCoordsSelection, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(singlePointCoordsSelection);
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

    public void SelectMeasureTypeAndCommitInCanvas(bool navigateToPrimaryDrawingWindow = false, int numberOfPoints = 2)
    {
      if (navigateToPrimaryDrawingWindow)
      {
        NavigateToPrimaryDrawingWindow();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      }
      _waitHelper.PowerNap("large");
      if (numberOfPoints == 2)
      {
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointsCoords);
      }
      else
      {
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPoints3Coords);
      }
      _waitHelper.PowerNap("large");
      RightClickMenuOptionsInTheCanvas(singlePointCoordsSelection, "commit");
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CancelTakeoff(bool cancelOnPrimaryApplicationWindow = false)
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointsCoords);
      _waitHelper.PowerNap("large");
      if (cancelOnPrimaryApplicationWindow)
      {
        NavigateToPrimaryApplicationWindow();
        _contentSearchPage.ClickCancelButton();
        _spinners.WaitForTinyBlueSpinnerToBeInvisible();
        _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
        NavigateToPrimaryDrawingWindow();
      }
      else
      {
        RightClickMenuOptionsInTheCanvas(singlePointCoordsSelection, "cancel");
        _spinners.WaitForWhiteBlueSpinnerToBeVisible();
        _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      }
    }

    public void DrawAnnotationInCanvas(bool navigateToPrimaryDrawingWindow = false)
    {
      if (navigateToPrimaryDrawingWindow)
      {
        NavigateToPrimaryDrawingWindow();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      }
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointsCoords);
      _waitHelper.PowerNap("large");
    }

    public void SeparateWindows()
    {
      _graphicalTakeOffPage.ClickSeparateWindowsButton();
      _waitHelper.PowerNap("large");
    }
  }
}
