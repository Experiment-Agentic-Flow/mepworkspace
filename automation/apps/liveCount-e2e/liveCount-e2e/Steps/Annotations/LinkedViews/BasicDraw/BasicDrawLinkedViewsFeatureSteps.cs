using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.LinkedViews.BasicDraw
{
  [Binding]
  internal class BasicDrawLinkedViewsFeatureSteps
  {
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private LinkedViewHelper _linkedViewHelper;
    private WaitHelper _waitHelper;

    public BasicDrawLinkedViewsFeatureSteps
     (
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DrawingRenameHelper drawingRenameHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LinkedViewHelper linkedViewHelper,
     WaitHelper waitHelper

     )
    {
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingRenameHelper = drawingRenameHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _linkedViewHelper = linkedViewHelper;
      _waitHelper = waitHelper;
    }

    [Then(@"the estimator creates and accesses a linked view on a different drawing")]
    public void ThenTheEstimatorCreatesAndAccessesALinkedViewOnADifferentDrawing()
    {
      PointCoords[] xyCoords = { new(200, 200) };
      PointCoords[] xyCoords1 = { new(200, 205) };

      _linkedViewHelper.CreateLinkedViewOnDifferentDrawing();
      _waitHelper.PowerNap("large");
      _linkedViewHelper.VerifyLinkedViewLinkText(xyCoords, xyCoords1, "MultiPageDrawing1");
      _graphicalTakeoffAnnotationPage.ClickLinkedViewLinkText();
      _waitHelper.PowerNap("large");
      _linkedViewHelper.VerifyContextMenuForLinkedView(300, 300);
    }

    [Then(@"the estimator renames the drawing and verifies updated link text")]
    public void ThenTheEstimatorRenamesTheDrawingAndVerifiesUpdatedLinkText()
    {
      PointCoords[] xyCoords = { new(200, 200) };
      PointCoords[] xyCoords1 = { new(200, 205) };

      _drawingRenameHelper.ManualRenameActiveDrawingCanvas("_RenamedDrawing1");
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _linkedViewHelper.VerifyLinkedViewLinkText(xyCoords, xyCoords1, "_RenamedDrawing1");
    }

    [When(@"the estimator creates and accesses a linked view on the same drawing")]
    public void WhenTheEstimatorCreatesAndAccessesALinkedViewOnTheSameDrawing()
    {
      PointCoords[] xyCoords = { new(200, 200) };
      PointCoords[] xyCoords1 = { new(200, 205) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _linkedViewHelper.CreateLinkedViewOnSameDrawing();
      _waitHelper.PowerNap("large");
      _linkedViewHelper.VerifyLinkedViewLinkText(xyCoords, xyCoords1, "MultiPageDrawing1");
      _graphicalTakeoffAnnotationPage.ClickLinkedViewLinkText();
      _waitHelper.PowerNap("large");
      _linkedViewHelper.VerifyContextMenuForLinkedView(85, 85);
    }
  }
}
