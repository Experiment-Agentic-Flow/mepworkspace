using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.CanvasNonTakeoff
{
  [Binding]
  public class CanvasNonTakeoffFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private ImageComparisonHelper _imageComparisonHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public CanvasNonTakeoffFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     ImageComparisonHelper imageComparisonHelper,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _imageComparisonHelper = imageComparisonHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator deletes the annotation to verify rotate is enabled")]
    public void ThenTheEstimatorDeletesTheAnnotationToVerifyRotateIsEnabled()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords deleteCoords = new(85, 85);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deleteCoords);
      Assert.False(_canvasLeftHandNavigationToolbarPage.IsVisibleRoateDrawingButtonDisabled());
      _waitHelper.PowerNap("large");
      Assert.Equal("Rotate Right", _canvasLeftHandNavigationToolbarPage.ReturnTextDisabledRoateDrawingButton());
    }

    [Then(@"the estimator verifies the drawing cannot be rotated when annotations are present")]
    public void ThenTheEstimatorVerifiesTheDrawingCannotBeRotatedWhenAnnotationsArePresent()
    {
      PointCoords[] lengthDrawCoords = { new(85, 85), new(250, 85) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", lengthDrawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      Assert.True(_canvasLeftHandNavigationToolbarPage.IsVisibleRoateDrawingButton());
      _waitHelper.PowerNap("large");
      Assert.Equal("Unable to rotate drawing because there are annotations, views, takeoffs or the drawing has been compared against another", _canvasLeftHandNavigationToolbarPage.ReturnTextDisabledRoateDrawingButton());
    }

    [When(@"the estimator rotates the drawing")]
    public void WhenTheEstimatorRotatesTheDrawing()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _canvasLeftHandNavigationToolbarPage.ClickRotateButton90DegreeRight();
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare("baseLineRotatedDrawing.webp", "actualRotatedDrawing.webp", "croppedRotatedDrawing.webp"));
    }
  }
}
