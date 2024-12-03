using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CircleData;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using liveCount_e2e.TestData.ManualCountData;
using liveCount_e2e.TestData.PolygonData;
using liveCount_e2e.TestData.RectangleData;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using OpenQA.Selenium.Interactions;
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

    private readonly WebDriverManager _webDriverManager;
    private AreaHelper _areaHelper;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CircleHelper _circleHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private LengthHelper _lengthHelper;
    private ManualCountHelper _manualCountHelper;
    private NoteHelper _noteHelper;
    private PolygonHelper _polygonHelper;
    private PolygonWorkspaceHelper _polygonWorkspaceHelper;
    private RectangleHelper _rectangleHelper;
    private RectangularWorkspaceHelper _rectangularWorkspaceHelper;
    private SecondaryDrawingWindowHelper _secondaryDrawingWindowHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _area;
    private CommonAnnotationData _circle;
    private CommonAnnotationData _count;
    private CommonAnnotationData _length;
    private CommonAnnotationData _note;
    private CommonAnnotationData _polygon;
    private CommonAnnotationData _polyWS;
    private CommonAnnotationData _rectangle;
    private CommonAnnotationData _rectWS;

    #endregion Common Annotation Data

    public SecondaryDrawingWindowFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CircleHelper circleHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     LC_AssertHelper assertHelper,
     LengthHelper lengthHelper,
     ManualCountHelper manualCountHelper,
     RectangularWorkspaceHelper rectangularWorkspaceHelper,
     PolygonHelper polygonHelper,
     PolygonWorkspaceHelper polygonWorkspaceHelper,
     RectangleHelper rectangleHelper,
     SecondaryDrawingWindowHelper secondaryDrawingWindowHelper,
     WaitHelper waitHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     AreaHelper areaHelper,
     NoteHelper noteHelper,
     WebDriverManager webDriverManager
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _circleHelper = circleHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _lengthHelper = lengthHelper;
      _manualCountHelper = manualCountHelper;
      _noteHelper = noteHelper;
      _polygonHelper = polygonHelper;
      _rectangleHelper = rectangleHelper;
      _rectangularWorkspaceHelper = rectangularWorkspaceHelper;
      _secondaryDrawingWindowHelper = secondaryDrawingWindowHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _polygonWorkspaceHelper = polygonWorkspaceHelper;
      _areaHelper = areaHelper;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
      _rectWS = common[12];
      _polyWS = common[10];
      _area = common[1];
      _length = common[17];
      _count = common[4];
      _polygon = common[9];
      _rectangle = common[11];
      _circle = common[3];
      _note = common[8];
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
      PointCoords[] deselectCoords = { new(600, 600) };
      RectangleCoords moveStartEndCoords = new(185, 185, 500, 500);

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects the rectangular workspace at its new location on the primary drawing")]
    public void ThenTheEstimatorSelectsTheRectangularWorkspaceAtItsNewLocationOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(500, 500) };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_rectWS);
      _assertHelper.WorkspaceAssertHelper("Workspace 1", "1/8\" = 1'");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "delete");
    }

    [When(@"the estimator verifies the rectangular workspace is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheRectangularWorkspaceIsSyncedToTheSecondaryDrawingWindow()
    {
      _secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromLeftHandNavigationPanelDrawingList(0);
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(185, 185);
    }

    #endregion Rectangular WS

    #region Polygon WS

    [Then(@"the estimator draws a polygon workspace on the primary drawing")]
    public void ThenTheEstimatorDrawsAPolygonWorkspaceOnThePrimaryDrawing()
    {
      PointCoords[] drawWSCoords = {
        new(85, 85),
        new(85, 300),
        new(300, 300),
        new(300, 85),
      };
      _polygonWorkspaceHelper.DrawPolygonWorkspaceOnLayerStyle(drawWSCoords, "default");
    }

    [Then(@"the estimator moves the polygon workspace to a new location on the secondary drawing window")]
    public void ThenTheEstimatorMovesThePolygonWorkspaceToANewLocationOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectRectCoords = { new(185, 185) };
      RectangleCoords moveStartEndCoords = new(185, 185, 500, 500);
      PointCoords[] deselectRectCoords = { new(600, 600) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects the polygon workspace at its new location on the primary drawing")]
    public void ThenTheEstimatorSelectsThePolygonWorkspaceAtItsNewLocationOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(500, 500) };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_polyWS);
      _assertHelper.WorkspaceAssertHelper("Polygon Workspace 1", "1/8\" = 1'");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "delete");
    }

    [When(@"the estimator verifies the polygon workspace is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesThePolygonWorkspaceIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(185, 185);
    }

    #endregion Polygon WS

    #region Unlinked Area

    [Given(@"the estimator draws an unlinked area on the primary drawing")]
    public void GivenTheEstimatorDrawsAnUnlinkedAreaOnThePrimaryDrawing()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _areaHelper.DrawUnlinkedAreaOnLayerStyle("default");
    }

    [Then(@"the estimator resizes the unlinked area on the secondary drawing window")]
    public void ThenTheEstimatorResizesTheUnlinkedAreaOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectRectCoords = { new(150, 150) };
      RectangleCoords moveStartEndCoords = new(200, 250, 500, 500);
      PointCoords[] deselectRectCoords = { new(600, 600) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the unlinked area on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheUnlinkedAreaOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(150, 150) };
      var areaAnnotationData = new AreaAnnotationData
      {
        area = "165.26 ft",
        perimeter = "68.08 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_area);
      _assertHelper.AreaAssertHelper(areaAnnotationData);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 250, "delete");
    }

    [When(@"the estimator verifies the unlinked area is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheUnlinkedAreaIsSyncedToTheSecondaryDrawingWindow()
    {
      _secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromLeftHandNavigationPanelDrawingList(0);
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(150, 150);
    }

    #endregion Unlinked Area

    #region Unlinked Length

    [Then(@"the estimator draws an unlinked length on the primary drawing")]
    public void ThenTheEstimatorDrawsAnUnlinkedLengthOnThePrimaryDrawing()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      _lengthHelper.DrawBasicUnlinkedLength(xyPointCoords);
    }

    [Then(@"the estimator resizes the unlinked length on the secondary drawing window")]
    public void ThenTheEstimatorResizesTheUnlinkedLengthOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectRectCoords = { new(250, 85) };
      RectangleCoords moveStartEndCoords = new(250, 85, 350, 85);

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the unlinked length on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheUnlinkedLengthOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(85, 85) };
      var lengthData = new LengthData
      {
        totalCount = "4 of 4",
        totalSegments = "3 of 3",
        totalLength = "14.13 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_length);
      _assertHelper.LengthAnnotationAssertHelper(lengthData);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectRectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "delete");
    }

    [When(@"the estimator verifies the unlinked length is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheUnlinkedLengthIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(85, 85);
    }

    #endregion Unlinked Length

    #region Unlinked Manual Count

    [Then(@"the estimator draws an unlinked manual count on the primary drawing")]
    public void ThenTheEstimatorDrawsAnUnlinkedManualCountOnThePrimaryDrawing()
    {
      PointCoords[] threePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85) };
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(threePointDrawCoords);
    }

    [Then(@"the estimator performs an add to run on the unlinked manual count on the secondary drawing window")]
    public void ThenTheEstimatorPerformsAnAddToRunOnTheUnlinkedManualCountOnTheSecondaryDrawingWindow()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(250, 85), new(300, 85) };
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator selects and verifies the unlinked manual count on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheUnlinkedManualCountOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(85, 85) };
      var manualCountData = new ManualCountData
      {
        totalCount = "5 of 5",
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_count);
      _assertHelper.ManualCountTotalCountAssertHelper(manualCountData);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "delete");
    }

    [When(@"the estimator verifies the unlinked manual count is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheUnlinkedManualCountIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(85, 85);
    }

    #endregion Unlinked Manual Count

    #region Polygon

    [Given(@"the estimator draws a polygon on the primary drawing")]
    public void GivenTheEstimatorDrawsAPolygonOnThePrimaryDrawing()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _polygonHelper.DrawPolygonOnLayerStyle("default");
    }

    [Then(@"the estimator resizes the polygon on the secondary drawing window")]
    public void ThenTheEstimatorResizesThePolygonOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectRectCoords = { new(150, 150) };
      RectangleCoords moveStartEndCoords = new(200, 250, 500, 500);
      PointCoords[] deselectRectCoords = { new(600, 600) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the polygon on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesThePolygonOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(150, 150) };
      var polygonData = new PolygonData
      {
        area = "165.26 ft",
        perimeter = "68.08 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_polygon);
      _assertHelper.PolygonAssertHelper(polygonData);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 250, "delete");
    }

    [When(@"the estimator verifies the polygon is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesThePolygonIsSyncedToTheSecondaryDrawingWindow()
    {
      _secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromLeftHandNavigationPanelDrawingList(0);
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(185, 185);
    }

    #endregion Polygon

    #region Rectangle

    [Then(@"the estimator draws a rectangle on the primary drawing")]
    public void ThenTheEstimatorDrawsARectangleOnThePrimaryDrawing()
    {
      _rectangleHelper.DrawRectangleOnLayerStyle("default");
    }

    [Then(@"the estimator resizes the rectangle on the secondary drawing window")]
    public void ThenTheEstimatorResizesTheRectangleOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectRectCoords = { new(150, 150) };
      RectangleCoords moveStartEndCoords = new(205, 204, 300, 300);
      PointCoords[] deselectRectCoords = { new(600, 600) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the rectangle on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheRectangleOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(150, 150) };
      var rectangleData = new RectangleData
      {
        area = "127.24 ft",
        perimeter = "45.12 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_rectangle);
      _assertHelper.RectangleAssertHelper(rectangleData);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 250, "delete");
    }

    [When(@"the estimator verifies the rectangle is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheRectangleIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(100, 100);
    }

    #endregion Rectangle

    #region Circle

    [Then(@"the estimator draws a circle on the primary drawing")]
    public void ThenTheEstimatorDrawsACircleOnThePrimaryDrawing()
    {
      _circleHelper.DrawCircleOnLayerStyle("default");
    }

    [Then(@"the estimator resizes the circle on the secondary drawing window")]
    public void ThenTheEstimatorResizesTheCircleOnTheSecondaryDrawingWindow()
    {
      RectangleCoords moveStartEndCoords = new(205, 204, 300, 300);
      PointCoords[] deSelectCircleCoords = { new(500, 500) };
      PointCoords[] selectCircleCoords = { new(150, 150) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCircleCoords);
    }

    [Then(@"the estimator selects and verifies the circle on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheCircleOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(150, 150) };
      var circleData = new CircleData
      {
        area = "236.34 ft",
        perimeter = "54.50 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_circle);
      _assertHelper.CircleAssertHelper(circleData);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 250, "delete");
    }

    [When(@"the estimator verifies the circle is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheCircleIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(100, 100);
    }

    #endregion Circle

    #region Note

    [Then(@"the estimator draws a note on the primary drawing")]
    public void ThenTheEstimatorDrawsANoteOnThePrimaryDrawing()
    {
      _noteHelper.DrawNote("default");
    }

    [Then(@"the estimator selects and verifies the note on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheNoteOnThePrimaryDrawing()
    {
      throw new PendingStepException();
    }

    [Then(@"the estimator updates the note text on the secondary drawing window")]
    public void ThenTheEstimatorUpdatesTheNoteTextOnTheSecondaryDrawingWindow()
    {
      PointCoords[] deSelectNoteCoords = { new(500, 500) };
      // Get the WebDriver instance from WebDriverManager
      var webDriver = _webDriverManager.WebDriver;

      // Initialize Actions object locally
      var actions = new Actions(webDriver);

      // Delete the annotation
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(new PointCoords(90, 85));

      // Send keys directly to the active context
      actions.SendKeys("2ndDrawing").Perform();

      // Move the mouse to deselect the note
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectNoteCoords);
    }

    [When(@"the estimator verifies the note is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheNoteIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(90, 85);
    }

    #endregion Note

    #region Private Methods

    private void SwitchToPrimaryDrawingWindow()
    {
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(0);
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
    }

    private void SwitchToSecondaryDrawingWindowVerifyContextMenuShown(int rightClickX, int rightClickY)
    {
      PointCoords[] deSelectlengthCoords = { new(85, 800) };

      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(1);
      _waitHelper.WaitUntilUrlContains("drawing-viewer");
      Thread.Sleep(2000); //wait is needed to load the drawing and have the canvas and annotations displayed
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(rightClickX, rightClickY);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectlengthCoords);
    }

    #endregion Private Methods
  }
}
