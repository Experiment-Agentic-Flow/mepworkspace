using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CircleData;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.Dimension;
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
    private ArrowHelper _arrowHelper;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CircleHelper _circleHelper;
    private DimensionHelper _dimensionHelper;
    private FreehandHighlighterHelper _freehandHighlighterHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HighlighterHelper _highlighterHelper;
    private LengthHelper _lengthHelper;
    private ManualCountHelper _manualCountHelper;
    private NoteHelper _noteHelper;
    private PolygonHelper _polygonHelper;
    private PolygonWorkspaceHelper _polygonWorkspaceHelper;
    private RectangleHelper _rectangleHelper;
    private RectangularWorkspaceHelper _rectangularWorkspaceHelper;
    private SecondaryDrawingWindowHelper _secondaryDrawingWindowHelper;
    private WaitHelper _waitHelper;
    private CanvasToasterPage _canvasToasterPage;

    #endregion Private Variables

    #region Constructor

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _area;
    private CommonAnnotationData _arrow;
    private CommonAnnotationData _circle;
    private CommonAnnotationData _count;
    private CommonAnnotationData _dimension;
    private CommonAnnotationData _freehandHighlighter;
    private CommonAnnotationData _length;
    private CommonAnnotationData _lineHighlighter;
    private CommonAnnotationData _note;
    private CommonAnnotationData _polygon;
    private CommonAnnotationData _polyWS;
    private CommonAnnotationData _rectangle;
    private CommonAnnotationData _rectWS;

    #endregion Common Annotation Data

    public SecondaryDrawingWindowFeatureSteps
     (
     AreaHelper areaHelper,
     ArrowHelper arrowHelper,
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CircleHelper circleHelper,
     DimensionHelper dimensionHelper,
     FreehandHighlighterHelper freehandHighlighterHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     HighlighterHelper highlighterHelper,
     LC_AssertHelper assertHelper,
     LengthHelper lengthHelper,
     ManualCountHelper manualCountHelper,
     NoteHelper noteHelper,
     PolygonHelper polygonHelper,
     PolygonWorkspaceHelper polygonWorkspaceHelper,
     RectangleHelper rectangleHelper,
     RectangularWorkspaceHelper rectangularWorkspaceHelper,
     SecondaryDrawingWindowHelper secondaryDrawingWindowHelper,
     WaitHelper waitHelper,
     WebDriverManager webDriverManager,
     CanvasToasterPage canvasToasterPage
     )
    {
      _assertHelper = assertHelper;
      _arrowHelper = arrowHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _dimensionHelper = dimensionHelper;
      _circleHelper = circleHelper;
      _freehandHighlighterHelper = freehandHighlighterHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _highlighterHelper = highlighterHelper;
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
      _canvasToasterPage = canvasToasterPage;
      InitializeData();
    }

    private void InitializeData()
    {
      _area = common[1];
      _arrow = common[2];
      _circle = common[3];
      _count = common[4];
      _dimension = common[5];
      _freehandHighlighter = common[6];
      _lineHighlighter = common[7];
      _note = common[8];
      _polygon = common[9];
      _polyWS = common[10];
      _rectangle = common[11];
      _rectWS = common[12];
      _length = common[17];
    }

    #endregion Constructor

    #region Rectangular WS

    [Given(@"the estimator draws a rectangular workspace on the primary drawing")]
    public void GivenTheEstimatorDrawsARectangularWorkspaceOnThePrimaryDrawing()
    {
      RectangleCoords drawCoords = new(85, 85, 300, 300);

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawCoords, "default");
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
      PointCoords[] selectCoords = { new(500, 500) };
      PointCoords[] deselectCoords = { new(85, 85) };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_rectWS);
      _assertHelper.WorkspaceAssertHelper("Workspace 1", "1/8\" = 1'");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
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
      PointCoords[] drawCoords = {
        new(85, 85),
        new(85, 300),
        new(300, 300),
        new(300, 85),
      };
      _polygonWorkspaceHelper.DrawPolygonWorkspaceOnLayerStyle(drawCoords, "default");
    }

    [Then(@"the estimator moves the polygon workspace to a new location on the secondary drawing window")]
    public void ThenTheEstimatorMovesThePolygonWorkspaceToANewLocationOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectCoords = { new(185, 185) };
      RectangleCoords moveStartEndCoords = new(185, 185, 500, 500);
      PointCoords[] deselectCoords = { new(600, 600) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects the polygon workspace at its new location on the primary drawing")]
    public void ThenTheEstimatorSelectsThePolygonWorkspaceAtItsNewLocationOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(500, 500) };
      PointCoords[] deselectCoords = { new(85, 85) };

      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_polyWS);
      _assertHelper.WorkspaceAssertHelper("Polygon Workspace 1", "1/8\" = 1'");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();

    }

    [When(@"the estimator verifies the polygon workspace is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesThePolygonWorkspaceIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(100, 100);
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
      PointCoords[] selectCoords = { new(150, 150) };
      RectangleCoords moveStartEndCoords = new(200, 250, 500, 500);
      PointCoords[] deselectCoords = { new(600, 600) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the unlinked area on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheUnlinkedAreaOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(150, 150) };
      PointCoords[] deselectCoords = { new(600, 600) };
      var areaAnnotationData = new AreaAnnotationData
      {
        area = "165.26 ft",
        perimeter = "68.08 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_area);
      _assertHelper.AreaAssertHelper(areaAnnotationData);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(400, 400, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

    [When(@"the estimator verifies the unlinked area is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheUnlinkedAreaIsSyncedToTheSecondaryDrawingWindow()
    {
      _secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromLeftHandNavigationPanelDrawingList(0);
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(200, 200);
    }

    #endregion Unlinked Area

    #region Unlinked Length

    [Then(@"the estimator draws an unlinked length on the primary drawing")]
    public void ThenTheEstimatorDrawsAnUnlinkedLengthOnThePrimaryDrawing()
    {
      PointCoords[] drawCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      _lengthHelper.DrawBasicUnlinkedLength(drawCoords);
    }

    [Then(@"the estimator resizes the unlinked length on the secondary drawing window")]
    public void ThenTheEstimatorResizesTheUnlinkedLengthOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectCoords = { new(250, 85) };
      PointCoords[] deselectCoords = { new(600, 600) };
      RectangleCoords moveStartEndCoords = new(250, 85, 350, 85);

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the unlinked length on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheUnlinkedLengthOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };
      var lengthData = new LengthData
      {
        totalCount = "4 of 4",
        totalSegments = "3 of 3",
        totalLength = "14.13 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_length);
      _assertHelper.LengthAnnotationAssertHelper(lengthData);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(350, 85, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

    [When(@"the estimator verifies the unlinked length is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheUnlinkedLengthIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(100, 85);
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
      PointCoords[] xyPointCoordsAddToRun = { new(350, 85), new(400, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator selects and verifies the unlinked manual count on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheUnlinkedManualCountOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };
      var manualCountData = new ManualCountData
      {
        totalCount = "5 of 5",
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_count);
      _assertHelper.ManualCountTotalCountAssertHelper(manualCountData);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "delete");
    }

    [When(@"the estimator verifies the unlinked manual count is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheUnlinkedManualCountIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(100, 85);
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
      PointCoords[] selectCoords = { new(150, 150) };
      RectangleCoords moveStartEndCoords = new(200, 250, 500, 500);
      PointCoords[] deselectCoords = { new(600, 600) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the polygon on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesThePolygonOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(150, 150) };
      PointCoords[] deselectCoords = { new(600, 600) };
      var polygonData = new PolygonData
      {
        area = "165.26 ft",
        perimeter = "68.08 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_polygon);
      _assertHelper.PolygonAssertHelper(polygonData);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(350, 350, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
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
      PointCoords[] selectCoords = { new(150, 150) };
      RectangleCoords moveStartEndCoords = new(205, 204, 300, 300);
      PointCoords[] deselectCoords = { new(600, 600) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the rectangle on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheRectangleOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(150, 150) };
      PointCoords[] deselectCoords = { new(600, 600) };
      var rectangleData = new RectangleData
      {
        area = "127.39 ft",
        perimeter = "45.15 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_rectangle);
      _assertHelper.RectangleAssertHelper(rectangleData);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 250, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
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

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCircleCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the circle on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheCircleOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(150, 150) };
      PointCoords[] deSelectCircleCoords = { new(500, 500) };
      var circleData = new CircleData
      {
        area = "236.52 ft",
        perimeter = "54.52 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_circle);
      _assertHelper.CircleAssertHelper(circleData);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCircleCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 250, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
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
      PointCoords[] selectCoords = { new(95, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };

      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_note);
      Assert.Equal("LCN 2ndDrawing", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextNoteText());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(95, 85, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

    [Then(@"the estimator updates the note text on the secondary drawing window")]
    public void ThenTheEstimatorUpdatesTheNoteTextOnTheSecondaryDrawingWindow()
    {
      var webDriver = _webDriverManager.WebDriver;
      var _actions = new Actions(webDriver);

      PointCoords[] selectCoords = { new(95, 85) };
      PointCoords[] deSelectCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      _actions.SendKeys("2ndDrawing").Perform();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    [When(@"the estimator verifies the note is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheNoteIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(95, 85);
    }

    #endregion Note

    #region Arrow

    [Then(@"the estimator copies and pastes the arrow on the secondary drawing window")]
    public void ThenTheEstimatorCopiesAndPastesTheArrowOnTheSecondaryDrawingWindow()
    {
      PointCoords[] deSelectArrowCoords = { new(150, 150) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectArrowCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 250, "paste");
    }

    [Then(@"the estimator draws an arrow on the primary drawing")]
    public void ThenTheEstimatorDrawsAnArrowOnThePrimaryDrawing()
    {
      _arrowHelper.DrawBasicArrowAnnotation();
    }

    [Then(@"the estimator selects and verifies the arrow on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheArrowOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(338, 278) };
      PointCoords[] deselectCoords = { new(400, 400) };

      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_arrow);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(338, 278, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 85, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

    [When(@"the estimator verifies the arrow is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheArrowIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(195, 84);
    }

    #endregion Arrow

    #region Line Highlighter

    [Then(@"the estimator draws a line highlighter on the primary drawing")]
    public void ThenTheEstimatorDrawsALineHighlighterOnThePrimaryDrawing()
    {
      _highlighterHelper.DrawLineHighlighterOnLayerStyle("default");
    }

    [Then(@"the estimator moves one point in the line highlighter to a new location on the secondary drawing window")]
    public void ThenTheEstimatorMovesOnePointInTheLineHighlighterToANewLocationOnTheSecondaryDrawingWindow()
    {
      PointCoords[] deselectCoords = { new(500, 500) };
      PointCoords[] selectCoords = { new(300, 85) };
      RectangleCoords moveStartEndCoords = new(300, 85, 300, 150);

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the line highlighter on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheLineHighlighterOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(300, 150) };
      PointCoords[] deselectCoords = { new(500, 500) };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_lineHighlighter);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 150, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

    [When(@"the estimator verifies the line highlighter is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheLineHighlighterIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(85, 85);
    }

    #endregion Line Highlighter

    #region Freehand Highlighter

    [Then(@"the estimator draws a freehand highlighter on the primary drawing")]
    public void ThenTheEstimatorDrawsAFreehandHighlighterOnThePrimaryDrawing()
    {
      _freehandHighlighterHelper.DrawFreehandHighlighterOnLayerStyle("default");
    }

    [Then(@"the estimator moves the freehand highlighter to a new location on the secondary drawing window")]
    public void ThenTheEstimatorMovesTheFreehandHighlighterToANewLocationOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };
      RectangleCoords moveStartEndCoords = new(85, 85, 300, 300);

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the freehand highlighter on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheFreehandHighlighterOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(300, 300) };
      PointCoords[] deselectCoords = { new(500, 500) };

      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_freehandHighlighter);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 300, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

    [When(@"the estimator verifies the freehand highlighter is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheFreehandHighlighterIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(85, 85);
    }

    #endregion Freehand Highlighter

    #region Dimension

    [Then(@"the estimator draws a dimension on the primary drawing")]
    public void ThenTheEstimatorDrawsADimensionOnThePrimaryDrawing()
    {
      _dimensionHelper.DrawDimensionOnLayerStyle("default");
    }

    [Then(@"the estimator resizes the dimension on the secondary drawing window")]
    public void ThenTheEstimatorResizesTheDimensionOnTheSecondaryDrawingWindow()
    {
      PointCoords[] selectCoords = { new(200, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };
      RectangleCoords moveStartEndCoords = new(200, 85, 400, 85);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects and verifies the dimension on the primary drawing")]
    public void ThenTheEstimatorSelectsAndVerifiesTheDimensionOnThePrimaryDrawing()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };
      var dimensionData = new DimensionData
      {
        totalLength = "16.80 ft"
      };
      SwitchToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_dimension);
      Assert.Equal(dimensionData.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

    [When(@"the estimator verifies the dimension is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheDimensionIsSyncedToTheSecondaryDrawingWindow()
    {
      SwitchToSecondaryDrawingWindowVerifyContextMenuShown(85, 85);
    }

    #endregion Dimension

    #region Private Methods

    private void SwitchToPrimaryDrawingWindow()
    {
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(0);
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }

    private void SwitchToSecondaryDrawingWindowVerifyContextMenuShown(int rightClickX, int rightClickY)
    {
      PointCoords[] deSelectlengthCoords = { new(85, 800) };

      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(1);
      _waitHelper.WaitUntilUrlContains("drawing-viewer");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectlengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(rightClickX, rightClickY);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectlengthCoords);
    }

    #endregion Private Methods
  }
}
