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
    private DrawingCompareHelper _drawingCompareHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    public ManualAlignmentFeatureSteps
  (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    DrawingCompareHelper drawingCompareHelper,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    WaitHelper waitHelper
  )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _drawingCompareHelper = drawingCompareHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator performs a drawing compare with manual alignment")]
    public void WhenTheEstimatorPerformsADrawingCompareWithManualAlignment()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("manualAlignment");
    }

    [When(@"the estimator selects the annotation on resulting manual compare to drawing")]
    public void ThenTheEstimatorSwitchesToTheFirstDrawingUsedInManualCompare()
    {
      int[] xyCoords = {200,200};
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }
  }
}
