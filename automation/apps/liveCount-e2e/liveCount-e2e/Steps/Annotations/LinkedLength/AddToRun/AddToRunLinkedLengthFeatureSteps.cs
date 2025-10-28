//using liveCount_e2e.Steps.Annotations.Linked_Length.Basic_Draw;
//using MEP.automation.core.Helpers;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using TechTalk.SpecFlow;

//namespace liveCount_e2e.Steps.Annotations.LinkedLength.AddToRun
//{
//  [Binding]
//  internal class AddToRunLinkedLengthFeatureSteps
//  {
//    #region Private Variables

//    private BasicDrawLinkedLengthAnnotationFeatureSteps _basicDrawLinkedLengthAnnotationFeatureSteps;
//    private CanvasAnnotationHelper _canvasAnnotationHelper;
//    private CanvasContextMenuHelper _canvasContextMenuHelper;
//    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
//    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
//    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
//    private WaitHelper _waitHelper;

//    #endregion Private Variables

//    #region Constructor

//    public AddToRunLinkedLengthFeatureSteps
//      (
//      BasicDrawLinkedLengthAnnotationFeatureSteps basicDrawLinkedLengthAnnotationFeatureSteps,
//      CanvasAnnotationHelper canvasAnnotationHelper,
//      CanvasContextMenuHelper canvasContextMenuHelper,
//      CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper,
//      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
//      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
//      WaitHelper waitHelper
//      )
//    {
//      _basicDrawLinkedLengthAnnotationFeatureSteps = basicDrawLinkedLengthAnnotationFeatureSteps;
//      _canvasAnnotationHelper = canvasAnnotationHelper;
//      _canvasContextMenuHelper = canvasContextMenuHelper;
//      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
//      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
//      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
//      _waitHelper = waitHelper;
//    }

//    #endregion Constructor

//    [Then(@"the estimator validates the Annotation Properties Side Panel for linked length increased by add to run")]
//    public void ThenTheEstimatorValidatesTheAnnotationPropertiesSidePanelForLinkedLengthIncreasedByAddToRun()
//    {
//      _basicDrawLinkedLengthAnnotationFeatureSteps.LinkedGeneralPropertiesValidation();
//      _basicDrawLinkedLengthAnnotationFeatureSteps.LinkedLengthIncreasedByAddToRunValidation();
//    }

//    [When(@"the estimator activates add to run by context menu")]
//    public void WhenTheEstimatorActivatesAddToRunByContextMenu()
//    {
//      PointCoords[] xyPointCoordsSelect = { new(85, 85) };
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
//      _waitHelper.PowerNap();
//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addToRun");
//    }

//    [When(@"the estimator activates add to run by shortcut key")]
//    public void WhenTheEstimatorActivatesAddToRunByShortcutKey()
//    {
//      PointCoords[] xyPointCoordsAddToRun = { new(300, 150) };
//      PointCoords[] xyPointCoordsSelect = { new(85, 85) };

//      _waitHelper.PowerNap("large");
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
//      _waitHelper.PowerNap("large");
//      _canvasKeyboardShortcutsHelper.AddToRunDefaultKeyboardShortcut();
//      _waitHelper.PowerNap("large");
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
//      _waitHelper.PowerNap("large");
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//      _waitHelper.PowerNap("large");
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
//      _waitHelper.PowerNap("large");
//    }

//    [When(@"the estimator cancels the add to run by annotation toolbar and selects the annotation")]
//    public void WhenTheEstimatorCancelsTheAddToRunByAnnotationToolbarAndSelectsTheAnnotation()
//    {
//      PointCoords[] xyPointCoords = { new(250, 85) };

//      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedLength");
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
//    }

//    [When(@"the estimator cancels the add to run by context menu cancel and selects the annotation")]
//    public void WhenTheEstimatorCancelsTheAddToRunByContextMenuCancelAndSelectsTheAnnotation()
//    {
//      PointCoords[] xyPointCoords = { new(250, 85) };

//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "cancel");
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
//    }

//    [When(@"the estimator cancels the add to run by undo and selects the annotation")]
//    public void WhenTheEstimatorCancelsTheAddToRunByUndoAndSelectsTheAnnotation()
//    {
//      PointCoords[] xyPointCoords = { new(250, 85) };

//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "undo");
//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "undo");
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
//    }

//    [When(@"the estimator draws additional segment")]
//    public void WhenTheEstimatorDrawsAdditionalSegment()
//    {
//      PointCoords[] xyPointCoords = { new(300, 150) };

//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
//      _waitHelper.PowerNap("medium");
//    }

//    [When(@"the estimator draws additional segment and remains in draw operation")]
//    public void WhenTheEstimatorDrawsAdditionalSegmentAndRemainsInDrawOperation()
//    {
//      PointCoords[] xyPointCoords = { new(300, 150) };

//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
//    }
//  }
//}
