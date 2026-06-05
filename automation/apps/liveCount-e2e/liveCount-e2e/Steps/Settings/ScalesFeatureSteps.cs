using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.settings.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Settings
{
  [Binding]
  public class ScalesFeatureSteps
  {
    #region Private Variables

    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsPage _drawingsPage;
    private HeaderPage _headerPage;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ScalesHelper _scalesHelper;
    private SettingsScalesPage _settingsScalesPage;
    private WaitHelper _waitHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    #endregion Private Variables

    #region Constructor

    public ScalesFeatureSteps
     (
     CanvasSetupHelper canvasSetupHelper,
     CanvasScaleDropdownPage canvasScaleDropdownPage,
     DrawingsPage drawingsPage,
     HeaderPage headerPage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper,
     ScalesHelper scalesHelper,
     SettingsScalesPage settingsScalesPage,
     ScenarioContext scenarioContext,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage
     )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _canvasScaleDropdownPage = canvasScaleDropdownPage;
      _drawingsPage = drawingsPage;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _scalesHelper = scalesHelper;
      _settingsScalesPage = settingsScalesPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _isMetric = scenarioContext.IsMetric();
    }

    #endregion Constructor

    #region Create Imperial Scale

    [Then(@"the created scale is present in drawing scale dropdowns")]
    public void ThenTheCreatedScaleIsPresentInDrawingScaleDropdowns()
    {
      _headerPage.ClickGoBackLink();
      _canvasSetupHelper.SetScale("AutoScale", "canvas");
      Assert.Equal("AutoScale", _canvasScaleDropdownPage.ReturnCanvasScaleDropdownText());
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      Assert.Equal("AutoScale", _drawingsPage.ReturnTextAssignedDrawingScale());
    }

    [Then(@"the estimator deletes the created scale")]
    public void ThenTheEstimatorDeletesTheCreatedScale()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _settingsScalesPage.ClickScalesShortcutsLink();
      _scalesHelper.DeleteScaleIfOneExists("AutoScale");
      Assert.False(_settingsScalesPage.IsCustomScaleVisible());
    }

    [When(@"the estimator creates a duplicate named scale")]
    public void WhenTheEstimatorCreatesADuplicateNamedScale()
    {
      _scalesHelper.CreateScaleWithParameters("AutoScale", "3", "Inches", "15", "Feet");
      Assert.Equal("Please enter a unique scale name", _settingsScalesPage.ReturnDuplicateScaleError());
      _settingsScalesPage.ClickCancelNewScaleButtonModal();
    }

    [When(@"the estimator creates a new imperial scale")]
    public void WhenTheEstimatorCreatesANewImperialScale()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _scalesHelper.CreateNewDrawingScale("AutoScale", "3", "Inches", "15", "Feet");
      _scalesHelper.VerifyCreatedScaleInGrid("AutoScale", "3.00 Inches", "15.00 Feet");
    }

    #endregion Create Imperial Scale

    #region Create Metric Scale

    [When(@"the estimator creates a new metric scale")]
    public void WhenTheEstimatorCreatesANewMetricScale()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _scalesHelper.CreateNewDrawingScale("AutoScale", "1.5", "Centimeters", "30.5", "Meters");
      _scalesHelper.VerifyCreatedScaleInGrid("AutoScale", "1.50 Centimeters", "30.50 Meters");
    }

    #endregion Create Metric Scale

    #region Create Mixed Scale Metric to Imperial

    [When(@"the estimator creates a metric to imperial scale")]
    public void WhenTheEstimatorCreatesAMetricToImperialScale()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _scalesHelper.CreateNewDrawingScale("AutoScale", "1", "Centimeters", "50", "Feet");
      _scalesHelper.VerifyCreatedScaleInGrid("AutoScale", "1.00 Centimeters", "50.00 Feet");
    }

    #endregion Create Mixed Scale Metric to Imperial

    #region Create Mixed Scale Imperial to Metric

    [When(@"the estimator creates an imperial to metric scale")]
    public void WhenTheEstimatorCreatesAnImperialToMetricScale()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _scalesHelper.CreateNewDrawingScale("AutoScale", "1.33", "Inches", "30.5", "Meters");
      _scalesHelper.VerifyCreatedScaleInGrid("AutoScale", "1.33 Inches", "30.50 Meters");
    }

    #endregion Create Mixed Scale Imperial to Metric
  }
}
