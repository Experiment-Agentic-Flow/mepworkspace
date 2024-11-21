using DocumentFormat.OpenXml.Wordprocessing;
using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.SecondaryDrawingWindow
{
  [Binding]
  public class SecondaryDrawingWindowFeatureSteps
  {
    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private PolygonWorkspaceHelper _polygonWorkspaceHelper;
    private RectangularWorkspaceHelper _rectangularWorkspaceHelper;
    private SecondaryDrawingWindowHelper _secondaryDrawingWindowHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _customStyleData;
    private CommonAnnotationData _defaultStyleData;
    private CommonAnnotationData _rectWS;
    private CommonAnnotationData _updatedStyleData;

    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    public SecondaryDrawingWindowFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     LC_AssertHelper assertHelper,
     RectangularWorkspaceHelper rectangularWorkspaceHelper,
     PolygonWorkspaceHelper polygonWorkspaceHelper,
     SecondaryDrawingWindowHelper secondaryDrawingWindowHelper,
     WaitHelper waitHelper,
     CanvasContextMenuHelper canvasContextMenuHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _rectangularWorkspaceHelper = rectangularWorkspaceHelper;
      _secondaryDrawingWindowHelper = secondaryDrawingWindowHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _polygonWorkspaceHelper = polygonWorkspaceHelper;
      _waitHelper = waitHelper;
      _rectWS = common[12];
    }

    #endregion Constructor

    #region Rectangular WS

    [Given(@"the estimator draws a rectangular workspace on the primary drawing")]
    public void GivenTheEstimatorDrawsARectangularWorkspaceOnThePrimaryDrawing()
    {
      RectangleCoords drawWSCoords = new(85, 85, 300, 300);

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "default");
    }

    [Then(@"the estimator moves the rectangular workspace to a new location on the secondary drawing window")]
    public void ThenTheEstimatorMovesTheRectangularWorkspaceToANewLocationOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectRectCoords = { new(600, 600) };
      RectangleCoords moveStartEndCoords = new(185, 185, 500, 500);

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects the rectangular workspace at its new location on the primary drawing")]
    public void ThenTheEstimatorSelectsTheRectangularWorkspaceAtItsNewLocationOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(500, 500) };
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(0);
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      Thread.Sleep(2000); //wait is needed to load the drawing and have the canvas and annotations displayed
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_rectWS);
      _assertHelper.WorkspaceAssertHelper("Workspace 1", "1/8\" = 1'");
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(500, 500);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "delete");
    }

    [When(@"the estimator verifies the rectangular workspace is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheRectangularWorkspaceIsSyncedToTheSecondaryDrawingWindow()
    {
      _secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromLeftHandNavigationPanelDrawingList(0);
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(1);
      _waitHelper.WaitUntilUrlContains("drawing-viewer");
      Thread.Sleep(2000); //wait is needed to load the drawing and have the canvas and annotations displayed
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(185, 185);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
    }

    #endregion Rectangular WS

    #region Polygon WS

    [Then(@"the estimator draws a polygon workspace on the primary drawing")]
    public void ThenTheEstimatorDrawsAPolygonWorkspaceOnThePrimaryDrawing()
    {
      PointCoords[] drawWSCoords = {
        new(85, 85),
        new(300, 85),
        new(450, 150),
        new(300, 500),
        new(85, 500)
      };
      _polygonWorkspaceHelper.DrawPolygonWorkspaceOnLayerStyle(drawWSCoords, "default");
    }

    [Then(@"the estimator moves the polygon workspace to a new location on the secondary drawing window")]
    public void ThenTheEstimatorMovesThePolygonWorkspaceToANewLocationOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectRectCoords = { new(600, 600) };
      RectangleCoords moveStartEndCoords = new(185, 185, 185, 700);

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectRectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects the polygon workspace at its new location on the primary drawing")]
    public void ThenTheEstimatorSelectsThePolygonWorkspaceAtItsNewLocationOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(500, 500) };
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(0);
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      Thread.Sleep(2000); //wait is needed to load the drawing and have the canvas and annotations displayed
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_rectWS);
      _assertHelper.WorkspaceAssertHelper("Workspace 1", "1/8\" = 1'");
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(500, 500);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "delete");
    }

    [When(@"the estimator verifies the polygon workspace is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesThePolygonWorkspaceIsSyncedToTheSecondaryDrawingWindow()
    {
      PointCoords[] deSelectRectCoords = { new(85, 800) };
      //_secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromLeftHandNavigationPanelDrawingList(0);
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(1);
      _waitHelper.WaitUntilUrlContains("drawing-viewer");
      Thread.Sleep(2000); //wait is needed to load the drawing and have the canvas and annotations displayed
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(185, 185);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectRectCoords);
    }

    #endregion Polygon WS
  }
}
