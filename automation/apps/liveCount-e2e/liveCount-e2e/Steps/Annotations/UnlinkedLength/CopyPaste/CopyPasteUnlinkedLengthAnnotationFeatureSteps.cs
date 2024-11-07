//using liveCount_e2e.Helper;
//using MEP.automation.core.Helpers;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using TechTalk.SpecFlow;

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.CopyPaste
//{
//  [Binding]
//  internal class CopyPasteUnlinkedLengthAnnotationFeatureSteps
//  {
//    #region Private Variables

//    private CanvasAnnotationHelper _canvasAnnotationHelper;
//    private CanvasContextMenuHelper _canvasContextMenuHelper;
//    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
//    private CanvasSetupHelper _canvasSetupHelper;
//    private WaitHelper _waitHelper;

//    #endregion Private Variables

//    public CopyPasteUnlinkedLengthAnnotationFeatureSteps
//      (
//      CanvasAnnotationHelper canvasAnnotationHelper,
//      CanvasContextMenuHelper canvasContextMenuHelper,
//      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
//      WaitHelper waitHelper,
//      CanvasSetupHelper canvasSetupHelper
//      )
//    {
//      _canvasAnnotationHelper = canvasAnnotationHelper;
//      _canvasContextMenuHelper = canvasContextMenuHelper;
//      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
//      _waitHelper = waitHelper;
//      _canvasSetupHelper = canvasSetupHelper;
//    }

//    [When(@"the estimator copy and pastes the annotation on the same drawing by context menu")]
//    [When(@"the estimator copy and pastes the line highlighter annotation on same drawing")]
//    [When(@"the estimator copy and pastes the freehand highlighter annotation on same drawing")]
//    public void WhenTheEstimatorCopyAndPastesTheAnnotationOnTheSameDrawingByContextMenu()
//    {
//      RectangleCoords xyRecCoords = new(40, 40, 350, 200);

//      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "paste");
//      _waitHelper.PowerNap("large");
//    }

//    [When(@"the estimator copy and pastes the unlinked length annotation on different drawing")]
//    [When(@"the estimator copy and pastes the line highlighter annotation on different drawing")]
//    [When(@"the estimator copy and pastes the freehand highlighter annotation on different drawing")]
//    public void WhenTheEstimatorCopyAndPastesTheUnlinkedLengthAnnotationOnDifferentDrawing()
//    {
//      RectangleCoords xyRecCoords = new(40, 40, 350, 200);

//      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
//      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
//      _canvasDrawingDropdownPage.ClickDrawingDropdown();
//      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
//      _canvasDrawingDropdownPage.WaitForInvisibilityOfExpandedCanvasScaleDropdown();
//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "paste");
//      _waitHelper.PowerNap("large");
//    }
//  }
//}
