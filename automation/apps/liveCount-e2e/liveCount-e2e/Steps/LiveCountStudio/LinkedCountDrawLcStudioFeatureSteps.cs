using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LiveCountStudio;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.LiveCountStudio
{
  [Binding]
  public class LinkedCountDrawLcStudioFeatureSteps
  {
    private LiveCountStudioHelper _liveCountStudioHelper;
    private LiveCountStudioPage _liveCountStudioPage;
    private ScenarioContext _scenarioContext;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private ManualCountHelper _manualCountHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private bool _isMetric;

    public LinkedCountDrawLcStudioFeatureSteps
     (
     LiveCountStudioHelper liveCountStudioHelper,
     LiveCountStudioPage liveCountStudioPage,
     ScenarioContext scenarioContext,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     CanvasAnnotationHelper canvasAnnotationHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     ManualCountHelper manualCountHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage
     )
    {
      _liveCountStudioHelper = liveCountStudioHelper;
      _liveCountStudioPage = liveCountStudioPage;
      _scenarioContext = scenarioContext;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _manualCountHelper = manualCountHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _isMetric = scenarioContext.IsMetric();
    }

    [When(@"the tester draws a linked five point manual count")]
    public void WhenTheTesterDrawsALinkedFivePointManualCount()
    {

      // If not, use the default coordinates.
      PointCoords[] xyPointCoords =
        {
            new PointCoords(85, 85),
            new PointCoords(100, 85),
            new PointCoords(150, 85),
            new PointCoords(200, 85),
            new PointCoords(250, 85)
      };
      _liveCountStudioPage.InjectSignalRConsoleListener();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _liveCountStudioHelper.ValidateConsoleAndClear(
       0,
       0,
       5,
       0,
       "ft");
    }

    [When(@"the tester increases count by add to run")]
    public void WhenTheTesterIncreasesCountByAddToRun()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150), new PointCoords(450, 150) };
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _liveCountStudioHelper.ValidateConsoleAndClear(
       0,
       0,
       7,
       0,
       "ft");
    }

    [When(@"the tester splits the linked manual count")]
    public void WhenTheTesterSplitsTheLinkedManualCount()
    {
      RectangleCoords xyRecCoords = new(65, 65, 115, 115);
      PointCoords[] firstManualCountPointGroup1 = { new(85, 85) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPointGroup1);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "split");
      _liveCountStudioHelper.ValidateConsoleAndClear(
       0,
       0,
       5,
       0,
       "ft");
    }

    [When(@"the tester merges the linked manual count")]
    public void WhenTheTesterMergesTheLinkedManualCount()
    {
      PointCoords[] manualCountMerge = { new(450, 150) };
      _manualCountHelper.MergeManualCountAnnotation(85, 85, manualCountMerge);
      _liveCountStudioHelper.ValidateConsoleAndClear(
       0,
       0,
       7,
       0,
       "ft"
       );
    }

    [When(@"the tester uncounts a manual point")]
    public void WhenTheTesterUncountsAManualPoint()
    {
      PointCoords[] uncountedPoint = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(uncountedPoint);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _liveCountStudioHelper.ValidateConsoleAndClear(
     0,
     0,
     6,
     0,
     "ft");
    }

    [When(@"the tester deletes a point in the group")]
    public void WhenTheTesterDeletesAPointInTheGroup()
    {
      PointCoords[] deSelectCoords = { new(500, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "delete");
      _liveCountStudioHelper.ValidateConsoleAndClear(
      0,
      0,
      5,
      0,
      "ft");
    }

    [When(@"the tester links an unlinked manual count back to estimating")]
    public void WhenTheTesterLinksAnUnlinkedManualCountBackToEstimating()
    {
      PointCoords[] threePointDrawCoords = { new(85, 200), new(100, 200), new(150, 200) };
      PointCoords[] selectCoords = { new(100, 200) };
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(threePointDrawCoords);
      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Count", selectCoords);
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        0,
        3,
        0,
        "ft",
        1);
    }

    [Then(@"the tester draws a multi page manual point count")]
    public void ThenTheTesterDrawsAMultiPageManualPointCount()
    {
      PointCoords[] drawing1PointCoords = { new(85, 85), new(200, 85) };
      PointCoords[] drawing2PointCoords = { new(85, 100), new(150, 150), new(300, 150) };

      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", drawing1PointCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "multiPage");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawing2PointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _liveCountStudioHelper.ValidateConsoleAndClear(
        0,
        0,
        5,
        0,
        "ft");
    }



  }
}
