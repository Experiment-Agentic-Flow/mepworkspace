using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.VisibilitySettings
{
  [Binding]
  public class VisibilitySettingsFeatureSteps
  {
    #region Private Variables

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public VisibilitySettingsFeatureSteps
     (
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     WaitHelper waitHelper
     )
    {
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator verifies visibility tool state is retained")]
    public void ThenTheEstimatorVerifiesVisibilityToolStateIsRetained()
    {
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      VerifyVisibilityToolStateIsRetained();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      VerifyVisibilityToolStateIsRetained();
      _graphicalTakeoffAnnotationPage.ClickShowHideCrossHairButton();
      _waitHelper.PowerNap();
      _graphicalTakeoffAnnotationPage.ClickPolarModeButton();
      _waitHelper.PowerNap();
    }

    [When(@"the estimator enables crosshairs")]
    public void WhenTheEstimatorEnablesCrosshairs()
    {
      _graphicalTakeoffAnnotationPage.ClickShowHideCrossHairButton();
      _waitHelper.PowerNap();
    }

    [When(@"the estimator enables polar mode")]
    public void WhenTheEstimatorEnablesPolarMode()
    {
      _graphicalTakeoffAnnotationPage.ClickPolarModeButton();
    }

    [When(@"the estimator hides annotations from view")]
    public void WhenTheEstimatorHidesAnnotationsFromView()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationPage.ClickShowHideAnnotationButton();
    }

    [When(@"the estimator hides point text from view")]
    public void WhenTheEstimatorHidesPointTextFromView()
    {
      _graphicalTakeoffAnnotationPage.ClickShowHidePointTextButton();
      _waitHelper.PowerNap();
    }

    private void VerifyVisibilityToolStateIsRetained()
    {
      Assert.Equal("Show Annotations", _graphicalTakeoffAnnotationPage.ReturnToolTipTextShowHideAnnotationButton());
      Assert.Equal("Hide Point Text", _graphicalTakeoffAnnotationPage.ReturnToolTipTextShowHidePointTextButton());
      Assert.Equal("Hide Crosshairs", _graphicalTakeoffAnnotationPage.ReturnToolTipTextCrosshairButton());
      Assert.Equal("Deactivate Polar Mode", _graphicalTakeoffAnnotationPage.ReturnToolTipTextPolarModeButton());
    }
  }
}
