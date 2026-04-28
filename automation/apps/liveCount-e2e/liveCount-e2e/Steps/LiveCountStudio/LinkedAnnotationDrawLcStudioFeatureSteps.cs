using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LiveCountStudio;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.LiveCountStudio
{
  [Binding]
    public class LinkedAnnotationDrawLcStudioFeatureSteps
    {

    private static List<DrawingData> drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"));
    private DrawingData multiPageDrawings = drawings[0];
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private LiveCountStudioHelper _liveCountStudioHelper;
    private LiveCountStudioPage _liveCountStudioPage;
    private JobsHelper _jobsHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private ScenarioContext _scenarioContext;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private DrawingsPage _drawingsPage;
    private Spinners _spinner;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private WaitHelper _waitHelper;
    private LengthHelper _lengthHelper;
    private bool _isMetric;
    private By _byActualSizeButton = By.CssSelector("#canvasNavigationToolbar button[data-test-id='canvasToolZoomActualSize']");


    public LinkedAnnotationDrawLcStudioFeatureSteps
    (
    LiveCountStudioHelper liveCountStudioHelper,
    LiveCountStudioPage liveCountStudioPage,
    JobsHelper jobsHelper,
    ScenarioContext scenarioContext,
    DrawingsHelper drawingsHelper,
    GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
    DebugToolsSidePanelHelper debugToolsSidePanelHelper,
    CanvasAnnotationHelper canvasAnnotationHelper,
    GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
    DrawingsPage drawingsPage,
    Spinners spinner,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    WaitHelper waitHelper,
    LengthHelper lengthHelper,
    CanvasContextMenuHelper canvasContextMenuHelper
    )
    {
      _liveCountStudioHelper = liveCountStudioHelper;
      _liveCountStudioPage = liveCountStudioPage;
      _jobsHelper = jobsHelper;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _scenarioContext = scenarioContext;
      _isMetric = scenarioContext.IsMetric();
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _drawingsPage = drawingsPage;
      _spinner = spinner;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _waitHelper = waitHelper;
      _lengthHelper = lengthHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
    }

    [Given(@"the tester creates a new job in LC Studio")]
    public void GivenTheTesterCreatesANewJobInLCStudio()
    {
      var scale = "1/8\" = 1'";
      var unitOfMeasure = "Imperial (feet, inches)";

      if (_isMetric)
      {
        scale = "1 : 500";
        unitOfMeasure = "Metric (centimeters, meters)";
      }
      _liveCountStudioHelper.CreateNewLcStudioJob();
      _liveCountStudioPage.WaitForFileInputSelectorToExist();
      _liveCountStudioHelper.UploadDrawingsAndWaitToBeUploadedLcStudio(new List<(string fileName, FileExtension fileExtension)> {
        (multiPageDrawings.multiPageDrawing1, FileExtension.Png),
        (multiPageDrawings.multiPageDrawing2, FileExtension.Png),
        (multiPageDrawings.multiPageDrawing3, FileExtension.Png),
        (multiPageDrawings.multiPageDrawing4, FileExtension.Png)
      });
      _drawingsHelper.SetSingleScaleMultipleDrawings(scale);
      _drawingsPage.ClickFirstDrawingThumbnail();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _waitHelper.WaitUntilElementIsVisible(_byActualSizeButton);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }

    [When(@"the tester draws a linked three segment lenth annotation")]
    public void WhenTheTesterDrawsALinkedThreeSegmentLenthAnnotation()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };
      _liveCountStudioPage.InjectSignalRConsoleListener();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        8.8000000000000007,
        4,
        3,
        "ft");
    }

    [When(@"the tester moves a point")]
    public void WhenTheTesterMovesAPoint()
    {
      RectangleCoords moveStartEndCoords = new(200, 85, 300, 300);
      PointCoords[] deSelectLengthCoords = { new(500, 500) };
      PointCoords[] selectLengthCoords = { new(300, 300) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _liveCountStudioPage.ClearBrowserConsole();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        26.16,
        4,
        3,
        "ft");
    }

    [When(@"the tester perform an add to run")]
    public void WhenTheTesterPerformAnAddToRun()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(400, 85) };
      PointCoords[] xyPointCoordsSelect = { new(85, 85) };

      _lengthHelper.AddToRunForLength(85, 85, xyPointCoordsAddToRun);
      _liveCountStudioHelper.ValidateConsoleAndClear(
      0,
      34.159999999999997,
      5,
      4,
      "ft");
    }

    [When(@"the tester inserts a point")]
    public void WhenTheTesterInsertsAPoint()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(295, 85, "addPoint");
      _liveCountStudioHelper.ValidateConsoleAndClear(
      0,
      34.159999999999997,
      6,
      5,
      "ft");
    }

    [When(@"the tester splits the linked length")]
    public void WhenTheTesterSplitsTheLinkedLength()
    {
      PointCoords[] splitLinked = { new(85, 85) };
      PointCoords[] deSelectLengthCoords = { new(500, 500) };
      PointCoords[] selectLengthCoords = { new(100, 300) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 300, "split");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(splitLinked);
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        34.159999999999997,
        6,
        5,
        "ft");

    }

    [When(@"the tester merges the linked length")]
    public void WhenTheTesterMergesTheLinkedLength()
    {

    }

    [When(@"the tester uncounts a point")]
    public void WhenTheTesterUncountsAPoint()
    {
     
    }

    [When(@"the tester uncounts a segment")]
    public void WhenTheTesterUncountsASegment()
    {
   
    }



  }
}
