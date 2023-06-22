using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.Canvas;
using liveCount_e2e.TestData.DrawingStatus;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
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
    // Common Test Data
    DrawingScale imperialScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    DrawingScale metricScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[1];
    DrawingStatus drawingStatus = JsonConvert.DeserializeObject<List<DrawingStatus>>(File.ReadAllText(@"TestData/DrawingStatus/DrawingStatus.json"))[0];

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    public CanvasDrawingListFeatureSteps
     (
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasScaleDropdownPage canvasScaleDropdownPage,
     CanvasSetupHelper canvasSetupHelper,
     DrawingsHelper drawingsHelper,
     DrawingRenameHelper drawingRenameHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasScaleDropdownPage = canvasScaleDropdownPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingsHelper = drawingsHelper;
      _drawingRenameHelper = drawingRenameHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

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
          break;
        case "Metric (centimeters, meters)":
          _canvasScaleDropdownPage.ClickSpecificScaleInCanvasDropdown(metricScales.oneTo1000);
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
      _waitHelper.PowerNap("medium");
      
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
