using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
using MEP.automation.drawingCompare.Helper;
using MEP.automation.drawingCompare.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.DrawingCompare
{
  [Binding]
  internal class ManualAlignmentFeatureSteps
  {
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingCompareHelper _drawingCompareHelper;
    private DrawingComparePage _drawingComparePage;
    private WaitHelper _waitHelper;

    public ManualAlignmentFeatureSteps
  (
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    CanvasSetupHelper canvasSetupHelper,
    DrawingCompareHelper drawingCompareHelper,
    DrawingComparePage drawingComparePage,
    WaitHelper waitHelper
  )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingCompareHelper = drawingCompareHelper;
      _drawingComparePage = drawingComparePage;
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

    [When(@"estimator views the side panel after completing a drawing compare with manual alignment")]
    public void WhenEstimatorViewsTheSidePanelAfterCompletingADrawingCompareWithManualAlignment()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("manualAlignment");
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickViewSavedOverlayButton();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator performs a drawing compare with manual alignment")]
    public void WhenTheEstimatorPerformsADrawingCompareWithManualAlignment()
    {
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("manualAlignment");
    }
  }
}
