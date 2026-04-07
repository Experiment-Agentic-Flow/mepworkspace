using liveCount_e2e.Helper;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingCompare.Helper;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Blazemeter
{
  [Binding]
  public class BlazemeterPerformanceTestFeatureSteps
  {
    #region Private Variables

    private readonly WebDriverManager _webDriverManager;
    private AreaHelper _areaHelper;
    private ArrowHelper _arrowHelper;
    private AutomatedTakeoffHelper _automatedTakeoffHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasMeasurementSummaryPage _canvasMeasurementSummaryPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CircleHelper _circleHelper;
    private DimensionHelper _dimensionHelper;
    private DrawingCompareHelper _drawingCompareHelper;
    private DrawingsPage _drawingsPage;
    private DrawingsHelper _drawingsHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private FreehandHighlighterHelper _freehandHighlighterHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private HighlighterHelper _highlighterHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private LengthHelper _lengthHelper;
    private ManualCountHelper _manualCountHelper;
    private NamedViewHelper _namedViewHelper;
    private NoteHelper _noteHelper;
    private PolygonHelper _polygonHelper;
    private PolygonWorkspaceHelper _polygonWorkspaceHelper;
    private RectangleHelper _rectangleHelper;
    private RectangularWorkspaceHelper _rectangularWorkspaceHelper;
    private SecondaryDrawingWindowHelper _secondaryDrawingWindowHelper;
    private WaitHelper _waitHelper;
    private Spinners _spinner;
    private SymbolPointsHelper _symbolPointsHelper;
    private SymbolPointsPage _symbolPointsPage;

    #endregion Private Variables

    #region Constructor

    public BlazemeterPerformanceTestFeatureSteps
     (
     AreaHelper areaHelper,
     ArrowHelper arrowHelper,
     AutomatedTakeoffHelper automatedTakeoffHelper,
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasMeasurementSummaryPage canvasMeasurementSummaryPage,
     CanvasSetupHelper canvasSetupHelper,
     CircleHelper circleHelper,
     DimensionHelper dimensionHelper,
     DrawingCompareHelper drawingCompareHelper,
     DrawingsPage drawingsPage,
     DrawingsHelper drawingsHelper,
     DrawingRenameHelper drawingRenameHelper,
     FreehandHighlighterHelper freehandHighlighterHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
     GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
     GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage, 
     HighlighterHelper highlighterHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     LengthHelper lengthHelper,
     ManualCountHelper manualCountHelper,
     NamedViewHelper namedViewHelper,
     NoteHelper noteHelper,
     PolygonHelper polygonHelper,
     PolygonWorkspaceHelper polygonWorkspaceHelper,
     RectangleHelper rectangleHelper,
     RectangularWorkspaceHelper rectangularWorkspaceHelper,
     SecondaryDrawingWindowHelper secondaryDrawingWindowHelper,
     WaitHelper waitHelper,
     WebDriverManager webDriverManager,
     Spinners spinner,
     SymbolPointsHelper symbolPointsHelper,
     SymbolPointsPage symbolPointsPage
     )
    {
      _arrowHelper = arrowHelper;
      _automatedTakeoffHelper = automatedTakeoffHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasMeasurementSummaryPage = canvasMeasurementSummaryPage;
      _canvasSetupHelper = canvasSetupHelper;
      _dimensionHelper = dimensionHelper;
      _drawingCompareHelper = drawingCompareHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _drawingRenameHelper = drawingRenameHelper;
      _circleHelper = circleHelper;
      _freehandHighlighterHelper = freehandHighlighterHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _highlighterHelper = highlighterHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _lengthHelper = lengthHelper;
      _manualCountHelper = manualCountHelper;
      _namedViewHelper = namedViewHelper;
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
      _spinner = spinner;
      _symbolPointsHelper = symbolPointsHelper;
      _symbolPointsPage = symbolPointsPage;
    }

    #endregion Constructor

    [When(@"the tester uploads multiple page pdf")]
    public void WhenTheTesterUploadsMultiplePagePdf()
    {
      var scale = "1/8\" = 1'";
      _canvasSetupHelper.CreatePerformanceTestJob();
      _drawingsHelper.SetSingleScaleMultipleDrawings(scale);
    }

    [When(@"the tester performs an automated takeoff")]
    public void WhenTheTesterPerformsAnAutomatedTakeoff()
    {
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickAutomatedTakeoffButton();
      _drawingsPage.IsVisibleRunAutomatedTakeoffButton();
      _drawingsPage.ClickRunAutomatedTakeoffButton();
      _drawingsPage.IsInvisibleRunAutomatedTakeoffButton();
      _drawingsPage.WaitForVisibilityOfAiScaleDetectionSpinner();
      _drawingsPage.WaitForInvisibilityOfAiScaleDetectionSpinner();
      _drawingsPage.WaitForAutomatedTakeoffCompleteIcon();
    }

    [When(@"the tester navigates to the canvas and creates a pinned view")]
    public void WhenTheTesterNavigatesToTheCanvasAndCreatesAPinnedView()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _namedViewHelper.CreateNamedView("LcPerformance");
      _canvasLeftHandNavigationToolbarPage.ClickCloseLeftHandSidePanelButton();
    }

    [When(@"the tester draws a rectangular workspace and moves it to a new location")]
    public void WhenTheTesterDrawsARectangularWorkspaceAndMovesItToANewLocation()
    {
      RectangleCoords drawWsCoords = new(85, 85, 300, 300);
      PointCoords[] selectWSCoords = { new(100, 100) };
      RectangleCoords moveCoords = new(100, 100, 300, 100);
      

      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWsCoords, "custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveCoords);
    }

    [When(@"the tester draws a polygon workspace and moves it to a new location")]
    public void WhenTheTesterDrawsAPolygonWorkspaceAndMovesItToANewLocation()
    {
      PointCoords[] drawWSCoords = {
        new(85, 85),
        new(150, 85),
        new(150, 150),
        new(85, 150),
      };
      PointCoords[] selectWSCoords = { new(100, 100) };
      RectangleCoords moveCoords = new(100, 100, 400, 400);
      _polygonWorkspaceHelper.DrawPolygonWorkspaceOnLayerStyle(drawWSCoords, "default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveCoords);
    }

    [When(@"the tester draws an unlinked area and resizes it")]
    public void WhenTheTesterDrawsAnUnlinkedAreaAndResizesIt()
    {
      RectangleCoords moveStartEndCoords = new(200, 250, 300, 300);
      PointCoords[] deSelectPolyCoords = { new(500, 500) };
      PointCoords[] selectPolyCoords = { new(150, 150) };
      _areaHelper.DrawUnlinkedAreaOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolyCoords);
    }

    [When(@"the tester draws an unlinked length and increases the length")]
    public void WhenTheTesterDrawsAnUnlinkedLengthAndIncreasesTheLength()
    {
      PointCoords[] drawCoords = { new(325, 325), new(400, 325) };
      PointCoords[] selectCoords = { new(400, 325) };
      RectangleCoords moveStartEndCoords = new(400, 325, 450, 325);
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", drawCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [When(@"the tester draws an unlinked manual count and performs an add to run")]
    public void WhenTheTesterDrawsAnUnlinkedManualCountAndPerformsAnAddToRun()
    {
      PointCoords[] drawCoords = { new(350, 350), new(375, 350) };
      PointCoords[] xyPointCoordsAddToRun = { new(400, 350) };
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(drawCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(375, 350, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the tester draws a polygon and resizes it")]
    public void WhenTheTesterDrawsAPolygonAndResizesIt()
    {
      PointCoords[] drawCoords = { new(500, 500), new(600, 500), new(650, 650) };
      PointCoords[] selectCoords = { new(550, 550) };
      RectangleCoords moveStartEndCoords = new(650, 650, 700, 700);
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Polygon", drawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [When(@"the tester draws a rectangle and resizes it")]
    public void WhenTheTesterDrawsARectangleAndResizesIt()
    {
      RectangleCoords xyRecCoords = new(85, 400, 300, 500);
      PointCoords[] selectCoords = { new(150, 475) };
      RectangleCoords moveStartEndCoords = new(300, 500, 325, 525);
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("Rectangle", xyRecCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [When(@"the tester draws a circle and copy pastes it")]
    public void WhenTheTesterDrawsACircleAndCopyPastesIt()
    {
      RectangleCoords drawCoords = new(660, 200, 725, 200);
      PointCoords[] deSelectCoords = { new(80, 80) };
      
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("Circle", drawCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(660, 200, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(900, 200, "paste");
    }

    [When(@"the tester draws note with custom text")]
    public void WhenTheTesterDrawsNoteWithCustomText()
    {
      PointCoords[] drawSelectCoords = { new(200, 550) };
      PointCoords[] deSelectCoords = { new(80, 80) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Note", drawSelectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationDrawHelper.EnterNoteTextCanvasAnnotation("LCN NOTE");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsClosed();
    }

    [When(@"the tester draws an arrow and moves it to a new location")]
    public void WhenTheTesterDrawsAnArrowAndMovesItToANewLocation()
    {
      PointCoords[] xyPointCoords = { new(85, 600), new(250, 600) };
      PointCoords[] selectCoords = { new(250, 600) };
      RectangleCoords moveStartEndCoords = new(250, 600, 800, 400);
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Arrow", xyPointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);

    }

    [When(@"the tester draws a line highlighter and updates its style preset")]
    public void WhenTheTesterDrawsALineHighlighterAndUpdatesItsStylePreset()
    {
      PointCoords[] xyPointCoords = { new(600, 85), new(800, 85) };
      PointCoords[] selectCoords = { new(600, 85) };
      PointCoords[] deSelectCoords = { new(80, 80) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("LineHighlighter", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelHelper.SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel("Branch Wiring");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    [When(@"the tester draws a freehand highlighter and update its highlighter color")]
    public void WhenTheTesterDrawsAFreehandHighlighterAndUpdateItsHighlighterColor()
    {
      PointCoords[] xyPointCoords = { new(900, 300), new(900, 500) };
      PointCoords[] selectCoords = { new(900, 500) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("FreehandHighlighter", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelHelper.SetHighlighterColorBlue();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    [When(@"the tester draws a pen annotation and updates its stroke width")]
    public void WhenTheTesterDrawsAPenAnnotationAndUpdatesItsStrokeWidth()
    {
      RectangleCoords xyRectangleCoords = new(85, 625, 300, 625);
      PointCoords[] selectCoords = { new(300, 625) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("Pen", xyRectangleCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelHelper.SetStrokeWidth("15");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    [When(@"the tester draws a dimension annotation and decreases the length")]
    public void WhenTheTesterDrawsADimensionAnnotationAndDecreasesTheLength()
    {
      PointCoords[] xyPointCoords = { new(700, 500), new(900, 500) };
      PointCoords[] selectCoords = { new(700, 500) };
      RectangleCoords moveStartEndCoords = new(700, 500, 800, 500);
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Dimension", xyPointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);

    }

    [When(@"the tester creates and draws primary auto count search results")]
    public void WhenTheTesterCreatesAndDrawsPrimaryAutoCountSearchResults()
    {
      RectangleCoords xyRectCoords = new(510, 459, 558, 543);
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(4);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _graphicalTakeoffAutoCountPage.ClickNewSearchAutoCountButton();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRectCoords);
      _graphicalTakeoffAutoCountHelper.SetAutoCountSearchParameters("LcPerformance", 80, "Original Rotation");
      _graphicalTakeoffAutoCountPage.ClickCreatePrimarySearchButton();
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _graphicalTakeoffAutoCountPage.ClickDrawAndCloseButton();
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();

    }

    [When(@"the tester auto renames the drawings")]
    public void WhenTheTesterAutoRenamesTheDrawings()
    {
      RectangleCoords panCoords = new(1550, 770, 85, 85);
      RectangleCoords panCoords2 = new(1500, 700, 550, 100);
      RectangleCoords xyCoordsDrawingName = new(500, 35, 745, 600);
      RectangleCoords xyCoordsSheetNumber = new(815, 310, 905, 590);

      _canvasSetupHelper.PanCanvasToLocation(panCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(panCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(panCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(panCoords2);
      _canvasLeftHandNavigationToolbarPage.ClickCanvasSelectButton();
      _drawingRenameHelper.AutoRenameActiveDrawingCanvas(xyCoordsDrawingName, xyCoordsSheetNumber);
    }

    [When(@"the tester performs a drawing compare")]
    public void WhenTheTesterPerformsADrawingCompare()
    {
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("autoAlignment");
    }

    [When(@"the tester update the drawings canvas drawing scale")]
    public void WhenTheTesterUpdateTheDrawingsCanvasDrawingScale()
    {
      _canvasSetupHelper.SetScale("1/16\" = 1'", "canvas");
    }

    [When(@"the tester opens the measurement summary and downloads the excel file")]
    public void WhenTheTesterOpensTheMeasurementSummaryAndDownloadsTheExcelFile()
    {
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryToolbarButton();
      _canvasMeasurementSummaryPage.WaitForLayerField(0);
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryDownloadButton();
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryToolbarButton();
    }

    [When(@"the tester creates a new symbol point and verifies it is displayed in settings")]
    public void WhenTheTesterCreatesANewSymbolPointAndVerifiesItIsDisplayedInSettings()
    {
      PointCoords[] singlePointCoords = { new(75, 75) };
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(singlePointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(singlePointCoords);
      _symbolPointsHelper.CreateCustomSymbolPointFromDrawing();
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _symbolPointsPage.ClickSymbolPointsLink(3);
      _symbolPointsHelper.DeleteAllCompanySymbolPoints();
    }
  }
}
