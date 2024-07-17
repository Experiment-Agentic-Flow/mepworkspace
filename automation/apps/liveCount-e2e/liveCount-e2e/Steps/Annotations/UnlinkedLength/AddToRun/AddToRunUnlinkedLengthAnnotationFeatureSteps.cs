using liveCount_e2e.Steps.Annotations.UnlinkedLength.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.AddToRun
{
  [Binding]
  internal class AddToRunUnlinkedLengthAnnotationFeatureSteps
  {
    #region Private Variables

    private BasicDrawUnlinkedLengthAnnotationFeatureSteps _basicDrawUnlinkedLengthAnnotationFeatureSteps;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public AddToRunUnlinkedLengthAnnotationFeatureSteps
     (
     BasicDrawUnlinkedLengthAnnotationFeatureSteps basicDrawUnlinkedLengthAnnotationFeatureSteps,
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     WaitHelper waitHelper
     )
    {
      _basicDrawUnlinkedLengthAnnotationFeatureSteps = basicDrawUnlinkedLengthAnnotationFeatureSteps;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the Annotation Properties Side Panel for unlinked length increased by add to run")]
    public void ThenTheEstimatorValidatesTheAnnotationPropertiesSidePanelForUnlinkedLengthIncreasedByAddToRun()
    {
      _basicDrawUnlinkedLengthAnnotationFeatureSteps.UnlinkedGeneralPropertiesValidation();
      _basicDrawUnlinkedLengthAnnotationFeatureSteps.UnlinkedLengthIncreasedByAddToRunValidation();
    }

    [When(@"the estimator activates add to run by context menu")]
    public void WhenTheEstimatorActivatesAddToRunByContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addToRun");
    }

    [When(@"the estimator activates add to run by shortcut key")]
    public void WhenTheEstimatorActivatesAddToRunByShortcutKey()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150) };
      PointCoords[] xyPointCoordsSelect = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
      _waitHelper.PowerNap("large");
      _canvasKeyboardShortcutsHelper.AddToRunDefaultKeyboardShortcut();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
      _waitHelper.PowerNap("medium");
    }

    [When(@"the estimator draws additional segment")]
    public void WhenTheEstimatorDrawsAdditionalSegment()
    {
      PointCoords[] xyPointCoords = { new(300, 150) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
    }

    [When(@"the estimator draws additional segment and remains in draw operation")]
    public void WhenTheEstimatorDrawsAdditionalSegmentAndRemainsInDrawOperation()
    {
      PointCoords[] xyPointCoords = { new(300, 150) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
    }
  }
}
