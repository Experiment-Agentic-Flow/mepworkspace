using liveCount_e2e.Helper;
using liveCount_e2e.TestData.Canvas;
using liveCount_e2e.TestData.Circle;
using liveCount_e2e.TestData.DrawingStatus;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.CanvasDrawingList
{
  [Binding]
  public class CanvasDrawingListFeatureSteps
  {
   #region Test Data

    DrawingScale imperialScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    DrawingScale metricScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[1];
    DrawingStatus drawingStatus = JsonConvert.DeserializeObject<List<DrawingStatus>>(File.ReadAllText(@"TestData/DrawingStatus/DrawingStatus.json"))[0];
    #endregion

    #region Global / Private Variables

    public ScaleChangeCircleData global;
    private static List<ScaleChangeCircleData> _circleScaleChangeDataAll;
    private static ScaleChangeCircleData _imperialScaleChange;
    private static ScaleChangeCircleData _metricScaleChange;

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;
    
    #endregion

    #region Constructor

    public CanvasDrawingListFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasScaleDropdownPage canvasScaleDropdownPage,
     CanvasSetupHelper canvasSetupHelper,
     DrawingsHelper drawingsHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasScaleDropdownPage = canvasScaleDropdownPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
      _circleScaleChangeDataAll = JsonConvert.DeserializeObject<List<ScaleChangeCircleData>>(File.ReadAllText(@"TestData/Circle/ScaleChangeCircleData.json"));
      _imperialScaleChange = _circleScaleChangeDataAll[0];
      _metricScaleChange = _circleScaleChangeDataAll[2];
    }

    #endregion

    [When(@"the estimator expands the canvas left hand panel drawing list")]
    public void WhenTheEstimatorExpandsTheCanvasLeftHandPanelDrawingList()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
    }

    [Then(@"the estimator validates the drawing scale on canvas drawing list for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheDrawingScaleOnCanvasDrawingListFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal("Scale: " + imperialScales.oneEighthToOne, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingScale(0));
          break;
        case "Metric (centimeters, meters)":
          Assert.Equal("Scale: " + metricScales.oneTo500, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingScale(0));
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator updates drawing scale on the canvas for '([^']*)'")]
    public void WhenTheEstimatorUpdatesDrawingScaleOnTheCanvasFor(string unitOfMeasure)
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _canvasScaleDropdownPage.ClickCanvasScaleDropdown();
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _canvasScaleDropdownPage.ClickSpecificScaleInCanvasDropdown(imperialScales.threeSixteenthToOne);
          global = _imperialScaleChange;
          break;
        case "Metric (centimeters, meters)":
          _canvasScaleDropdownPage.ClickSpecificScaleInCanvasDropdown(metricScales.oneTo1000);
          global = _metricScaleChange;
          break;
      }
      _waitHelper.PowerNap("medium");
    }

    [Then(@"the estimator validates the circle updated quantities via scale change")]
    public void ThenTheEstimatorValidatesTheCircleUpdatedQuantitiesViaScaleChange()
    {
      CircleChangeScaleAssertHelper();
    }

    //private void CircleChangeScaleAssertHelper(ScaleChangeCircleData scaleChangeData)
     public void CircleChangeScaleAssertHelper()
    { 
      Assert.Equal(global.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(global.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    [Then(@"the estimator validates the updated drawing scale on canvas drawing list for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheUpdatedDrawingScaleOnCanvasDrawingListFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal("Scale: " + imperialScales.threeSixteenthToOne, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingScale(0));
          break;
        case "Metric (centimeters, meters)":
          Assert.Equal("Scale: " + metricScales.oneTo1000, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingScale(0));
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Given(@"the estimator sets status to In Progress")]
    public void GivenTheEstimatorSetsStatusToInProgress()
    {
      _drawingsHelper.ClickStatusDropdownSelectStatus(0, "In Progress");
    }

    [Then(@"the estimator validates the In Progress status on canvas drawing list")]
    public void ThenTheEstimatorValidatesTheInProgressStatusOnCanvasDrawingList()
    {
      Assert.Equal(drawingStatus.inProgress, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingStatus(0));
    }

    [Given(@"the estimator sets status to Completed")]
    public void GivenTheEstimatorSetsStatusToCompleted()
    {
      _drawingsHelper.ClickStatusDropdownSelectStatus(0, "Complete");
    }

    [Then(@"the estimator validates the Completed status on canvas drawing list")]
    public void ThenTheEstimatorValidatesTheCompletedStatusOnCanvasDrawingList()
    {
      Assert.Equal(drawingStatus.completed, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingStatus(0));
    }

    [Then(@"the estimator validates the drawing has annotation icon is present")]
    public void ThenTheEstimatorValidatesTheDrawingHasAnnotationIconIsPresent()
    {
      Assert.True(_canvasLeftHandNavigationToolbarPage.IsVisibleDrawingHasAnnotationsIcon());
    }



  }
}
