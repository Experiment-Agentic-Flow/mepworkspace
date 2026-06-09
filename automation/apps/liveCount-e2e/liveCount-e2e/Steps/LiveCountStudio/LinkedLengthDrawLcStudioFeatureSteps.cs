using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LiveCountStudio;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.LiveCountStudio
{
  [Binding]
    public class LinkedLengthDrawLcStudioFeatureSteps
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
    private CanvasSnackbarPage _canvasSnackbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsHelper _userSettingsHelper;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private bool _isMetric;
    private By _byActualSizeButton = By.CssSelector("#canvasNavigationToolbar button[data-test-id='canvasToolZoomActualSize']");


    public LinkedLengthDrawLcStudioFeatureSteps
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
    CanvasContextMenuHelper canvasContextMenuHelper,
    CanvasSnackbarPage canvasSnackbarPage,
    CanvasToasterPage canvasToasterPage,
    GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
    HeaderPage headerPage,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    UserSettingsHelper userSettingsHelper,
    CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper,
    CanvasDrawingDropdownPage canvasDrawingDropdownPage,
    CanvasSetupHelper canvasSetupHelper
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
      _canvasSnackbarPage = canvasSnackbarPage;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _userSettingsHelper = userSettingsHelper;
      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasSetupHelper = canvasSetupHelper;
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
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickSetMultipleDrawingScaleButton();
      _drawingsPage.ScrollScaleFlyoutToItem(scale);
      _drawingsPage.ClickOnEqualScaleText(scale);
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
      PointCoords[] splitLinked = { new(400, 85) };
      PointCoords[] deSelectLengthCoords = { new(500, 500) };
      PointCoords[] selectLengthCoords = { new(100, 300) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 300, "split");
      _canvasSnackbarPage.IsSnackbarCancelButtonVisible();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(splitLinked);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        21.890000000000001,
        4,
        3,
        "ft");

    }

    [When(@"the tester merges the linked length")]
    public void WhenTheTesterMergesTheLinkedLength()
    {
      PointCoords[] splitLinked = { new(85, 85) };
      PointCoords[] deSelectLengthCoords = { new(500, 500) };
      PointCoords[] selectLengthCoords = { new(400, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(400, 85, "merge");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(splitLinked);
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        33.68,
        7,
        5,
        "ft");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
    }

    [When(@"the tester uncounts a point")]
    public void WhenTheTesterUncountsAPoint()
    {
      PointCoords[] uncountPt = { new(85, 85) };
      PointCoords[] deSelectLengthCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(uncountPt);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        33.68,
        6,
        5,
        "ft");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
    }

    [When(@"the tester uncounts a segment")]
    public void WhenTheTesterUncountsASegment()
    {
      PointCoords[] deselectCoords = { new(500, 500) };
      PointCoords[] selectCoords = { new(141, 242) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        19.789999999999999,
        6,
        4,
        "ft");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
    }

    [When(@"the tester draws a linked length with adders")]
    public void WhenTheTesterDrawsALinkedLengthWithAdders()
    {
      PointCoords[] DrawCoords1 = { new(85, 150), new(150, 150) };
      PointCoords[] DrawCoords2 = { new(250, 150) };
      PointCoords[] DrawCoords3 = { new(350, 150) };
      PointCoords[] DrawCoords4 = { new(450, 150) };
      PointCoords[] DrawCoords5 = { new(550, 150) };
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _userSettingsHelper.UserSettingsSelectVerticalLength("adders");
      _headerPage.ClickGoBackLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawLinkedLengthWithMultipleAdders(DrawCoords1, DrawCoords2, DrawCoords3, DrawCoords4, DrawCoords5);
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        94.790000000000006,
        6,
        5,
        "ft",
        1);
    }

    [When(@"the tester draws a linked length with elevation")]
    public void WhenTheTesterDrawsALinkedLengthWithElevation()
    {
      PointCoords[] DrawCoords1 = { new(85, 200), new(150, 200) };
      PointCoords[] DrawCoords2 = { new(250, 200), new(350, 200) };
      PointCoords[] DrawCoords3 = { new(450, 200), new(550, 200) };
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _userSettingsHelper.UserSettingsSelectVerticalLength("elevation");
      _headerPage.ClickGoBackLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawLinkedLengthWithElevationChange("elevation", DrawCoords1, DrawCoords2, DrawCoords3);
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        49.789999999999999,
        8,
        5,
        "ft",
        2);
    }

    [Then(@"the tester draws a disconnected multi page linked length")]
    public void ThenTheTesterDrawsADisconnectedMultiPageLinkedLength()
    {
      PointCoords[] drawing1Coords = { new(85, 325), new(150, 325), new(250, 325) };
      PointCoords[] drawing2Coords = { new(85, 325), new(150, 325) };
      PointCoords[] disconnectedCoords = { new(300, 325), new(450, 325) };

      _debugToolsSidePanelHelper.DrawLinkedMultiPageRunAcross2Drawings(drawing1Coords, drawing2Coords);
      _canvasKeyboardShortcutsHelper.DisconnectedDefaultKeyboardShortcut();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(disconnectedCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _liveCountStudioPage.VerifySignalRUpdateTakeoffDataMessage(
        0,
        12.27,
        7,
        3,
        "ft");
    }
  }
}
