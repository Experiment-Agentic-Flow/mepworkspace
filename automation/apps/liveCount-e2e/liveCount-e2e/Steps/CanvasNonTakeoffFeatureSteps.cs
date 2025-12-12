using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using System.Reflection;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.CanvasNonTakeoff
{
  [Binding]
  public class CanvasNonTakeoffFeatureSteps
  {
    #region Private Variables

    private ActionsHelper _actionsHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLayerPage _canvasLayerPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private ImageComparisonHelper _imageComparisonHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;
    private DrawingsPage _drawingsPage;

    #endregion Private Variables

    #region Constructor

    public CanvasNonTakeoffFeatureSteps
     (
     ActionsHelper actionsHelper,
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLayerPage canvasLayerPage,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     ImageComparisonHelper imageComparisonHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     DrawingsPage drawingsPage
     )
    {
      _actionsHelper = actionsHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLayerPage = canvasLayerPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _imageComparisonHelper = imageComparisonHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _drawingsPage = drawingsPage;
    }

    #endregion Constructor

    #region Scenario : Rotate Drawing with and without annotations

    [Then(@"the estimator deletes the annotation to verify rotate is enabled")]
    public void ThenTheEstimatorDeletesTheAnnotationToVerifyRotateIsEnabled()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords deleteCoords = new(85, 85);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deleteCoords);
      Assert.True(_canvasLeftHandNavigationToolbarPage.IsVisibleRoateDrawingButton());
    }

    [Then(@"the estimator verifies the drawing cannot be rotated when annotations are present")]
    public void ThenTheEstimatorVerifiesTheDrawingCannotBeRotatedWhenAnnotationsArePresent()
    {
      PointCoords[] lengthDrawCoords = { new(85, 85), new(250, 85) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", lengthDrawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      Assert.True(_canvasLeftHandNavigationToolbarPage.IsVisibleRoateDrawingButtonDisabled());
    }

    [When(@"the estimator rotates the drawing")]
    public void WhenTheEstimatorRotatesTheDrawing()
    {
      PointCoords[] selectCoords = { new(300, 300) };
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _canvasLeftHandNavigationToolbarPage.ClickRotateButton90DegreeRight();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare("baselineRotatedDrawing.webp", "actualRotatedDrawing.webp", "croppedRotatedDrawing.webp"));
    }

    #endregion Scenario : Rotate Drawing with and without annotations

    #region Scenario: Create new layer with and without default style

    [Then(@"the estimator creates a new layer without default style")]
    public void ThenTheEstimatorCreatesANewLayerWithoutDefaultStyle()
    {
      _canvasLayerHelper.CreateCustomLayerWithNoAssociatedStyle("LCN Auto Layer No Style");
      Assert.Equal("LCN Auto Layer No Style", _canvasLayerPage.ReturnTextFromLayerList(2));
      Assert.Equal("", _canvasLayerPage.ReturnTextFromAssociatedLayerStyle(2));
    }

    [Then(@"the estimator deletes the existing created layers")]
    public void ThenTheEstimatorDeletesTheExistingCreatedLayers()
    {
      _canvasLayerPage.ClickOnLayerStyleByName("Wiring Devices");
      _canvasLayerPage.ClickDeleteLayerButton();
      _canvasLayerPage.ClickConfirmLayerDelete();
      Assert.Equal(2, _canvasLayerPage.ReturnCountOfLayersDisplayed());
    }

    [When(@"the estimator creates a new layer with default style")]
    public void WhenTheEstimatorCreatesANewLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLayerPage.ClickManageLayersRightSidePanelButton();
      Assert.Equal("Default", _canvasLayerPage.ReturnTextFromLayerList(0));
      Assert.Equal("LCN Auto Layer", _canvasLayerPage.ReturnTextFromLayerList(1));
      Assert.Equal("_LCN AUTO STYLE", _canvasLayerPage.ReturnTextFromAssociatedLayerStyle(1));
    }

    [When(@"the estimator edits the layer name and style")]
    public void WhenTheEstimatorEditsTheLayerNameAndStyle()
    {
      _canvasLayerPage.ClickOnLayerStyleByName("_LCN AUTO STYLE");
      _canvasLayerPage.ClickEditLayerButton();
      _canvasLayerPage.ClearNewLayerNameField();
      _canvasLayerPage.SendKeysNewLayerNameField("EDITED - LCN Auto Layer");
      _canvasLayerPage.ClickDefaultStyleDropdown();
      _canvasLayerPage.ClickSpecificRecordDefaultStyleDropdown("Wiring Devices");
      _canvasLayerPage.ClickCreateLayerButton();
      _canvasLayerPage.WaitUntilEditedCustomLayerIsVisible();
      Assert.Equal("EDITED - LCN Auto Layer", _canvasLayerPage.ReturnTextFromLayerList(1));
      Assert.Equal("Wiring Devices", _canvasLayerPage.ReturnTextFromAssociatedLayerStyle(1));
    }

    #endregion Scenario: Create new layer with and without default style


    [When(@"the estimator pastes an image on the drawing")]
    public void WhenTheEstimatorPastesAnImageOnTheDrawing()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
      _drawingsPage.UploadImage(new[] { ("pinkpanther", FileExtension.Png) });
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator verifies the pasted image on the drawing")]
    public void ThenTheEstimatorVerifiesThePastedImageOnTheDrawing()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare("baselinePastedImage.webp", "actualPastedImage.webp", "croppedPastedImage.webp"));

    }


  }
}
