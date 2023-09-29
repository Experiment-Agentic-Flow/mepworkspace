using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
using MEP.automation.drawingCompare.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.DrawingCompare
{
  [Binding]
  internal class ManualAlignmentFeatureSteps
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingCompareHelper _drawingCompareHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    public ManualAlignmentFeatureSteps
  (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    CanvasSetupHelper canvasSetupHelper,
    DrawingCompareHelper drawingCompareHelper,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    WaitHelper waitHelper
  )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingCompareHelper = drawingCompareHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    [Given(@"the estimator launches takeoff")]
    public void GivenTheEstimatorLaunchesTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
    }

    [When(@"the estimator selects the annotation on resulting manual compare to drawing")]
    public void ThenTheEstimatorSwitchesToTheFirstDrawingUsedInManualCompare()
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }

    [When(@"the estimator performs a drawing compare with manual alignment")]
    public void WhenTheEstimatorPerformsADrawingCompareWithManualAlignment()
    {
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("manualAlignment");
    }
  }
}
