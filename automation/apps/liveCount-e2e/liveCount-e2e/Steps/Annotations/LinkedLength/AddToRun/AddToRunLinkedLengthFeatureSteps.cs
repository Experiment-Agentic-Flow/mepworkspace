using liveCount_e2e.Steps.Annotations.Linked_Length.Basic_Draw;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.AddToRun
{
  [Binding]
  class AddToRunLinkedLengthFeatureSteps
  {
    #region Private Variables

    private BasicDrawLinkedLengthAnnotationFeatureSteps _basicDrawLinkedLengthAnnotationFeatureSteps;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    
    #endregion Private Variables

    #region Constructor

    public AddToRunLinkedLengthFeatureSteps
      (
      BasicDrawLinkedLengthAnnotationFeatureSteps basicDrawLinkedLengthAnnotationFeatureSteps,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage
      )
    {
      _basicDrawLinkedLengthAnnotationFeatureSteps = basicDrawLinkedLengthAnnotationFeatureSteps;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the Annotation Properties Side Panel for linked length increased by add to run")]
    public void ThenTheEstimatorValidatesTheAnnotationPropertiesSidePanelForLinkedLengthIncreasedByAddToRun()
    {
      _basicDrawLinkedLengthAnnotationFeatureSteps.LinkedGeneralPropertiesValidation();
      _basicDrawLinkedLengthAnnotationFeatureSteps.LinkedLengthIncreasedByAddToRunValidation();
    }

    [When(@"the estimator cancels the add to run by undo and selects the annotation")]
    public void WhenTheEstimatorCancelsTheAddToRunByUndoAndSelectsTheAnnotation()
    {
      PointCoords[] xyPointCoords = { new(250, 85) };
     
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "undo");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "undo");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
    }

    [When(@"the estimator cancels the add to run by annotation toolbar and selects the annotation")]
    public void WhenTheEstimatorCancelsTheAddToRunByAnnotationToolbarAndSelectsTheAnnotation()
    {
      PointCoords[] xyPointCoords = { new(250, 85) };

      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
    }

    [When(@"the estimator cancels the add to run by context menu cancel and selects the annotation")]
    public void WhenTheEstimatorCancelsTheAddToRunByContextMenuCancelAndSelectsTheAnnotation()
    {
      PointCoords[] xyPointCoords = { new(250, 85) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "cancel");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
    }
  }
}
