using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LiveCountStudio;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.LiveCountStudio
{
  [Binding]
  public class LinkedAreaDrawLcStudioFeatureSteps
  {
    private LiveCountStudioHelper _liveCountStudioHelper;
    private LiveCountStudioPage _liveCountStudioPage;
    private ScenarioContext _scenarioContext;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private AreaHelper _areaHelper;
    private bool _isMetric;

    public LinkedAreaDrawLcStudioFeatureSteps
     (
     LiveCountStudioHelper liveCountStudioHelper,
     LiveCountStudioPage liveCountStudioPage,
     ScenarioContext scenarioContext,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     CanvasAnnotationHelper canvasAnnotationHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     AreaHelper areaHelper
     )
     {
      _liveCountStudioHelper = liveCountStudioHelper;
      _liveCountStudioPage = liveCountStudioPage;
      _scenarioContext = scenarioContext;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _areaHelper = areaHelper;
      _isMetric = scenarioContext.IsMetric();
    }

    [When(@"the tester draws a linked area annotation")]
    public void WhenTheTesterDrawsALinkedAreaAnnotation()
    {
      _liveCountStudioPage.InjectSignalRConsoleListener();
      _areaHelper.DrawLinkedAreaOnLayerStyle("default");
      _liveCountStudioHelper.ValidateConsoleAndClear(
       53.969999999999999,
       29.870000000000001,
       0,
       0,
       "ft");
  }

    [When(@"the tester resizes the linked area annotation")]
    public void WhenTheTesterResizesTheLinkedAreaAnnotation()
    {
      RectangleCoords moveStartEndCoords = new(200, 250, 300, 300);
      PointCoords[] selectPolyCoords = { new(130, 130) };
      PointCoords[] deSelectPolyCoords = { new(500, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolyCoords);
      _liveCountStudioHelper.ValidateConsoleAndClear(
       85.620000000000005,
       39.350000000000001,
       0,
       0,
       "ft");
    }

    [Then(@"the tester links an unlinked area back to estimating")]
    public void ThenTheTesterLinksAnUnlinkedAreaBackToEstimating()
    {
      PointCoords[] xyPointCoords = { new(200, 350), new(400, 350), new(350, 600) };
      PointCoords[] selectPolyCoords = { new(320, 420) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedArea", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Area", selectPolyCoords);
      _liveCountStudioHelper.ValidateConsoleAndClear(
       71.11,
       39.81,
       0,
       0,
       "ft",
       1);
    }

  }
}
