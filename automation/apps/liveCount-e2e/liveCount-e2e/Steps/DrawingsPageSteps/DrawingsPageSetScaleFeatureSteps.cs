using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.core.Values;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.DefaultDrawingScales;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using liveCount_e2e.TestData.Canvas;

namespace liveCount_e2e.Steps.DrawingsPageSteps
{
  [Binding]
  class DrawingsPageSetScaleFeatureSteps
  {
    // Data
    CanvasDrawings canvasDrawings = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];
    DrawingScale imperialScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    DefaultDrawingScales imperialDefaultScales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[0];
    DrawingScale metricScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[1];
    DefaultDrawingScales metricDefaultScales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[1];

    private DrawingsPage _drawingsPage;
    private DrawingsHelper _drawingsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;
    public DrawingsPageSetScaleFeatureSteps
    (
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      WaitHelper waitHelper
    )
    {
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator uploads single page drawing")]
    public void WhenTheEstimatorUploadsSinglePageDrawing()
    {
      _drawingsHelper.UploadAnyDrawing(canvasDrawings.singlePageDrawing, FileExtension.Png);
      _drawingsHelper.WaitForAllDrawingsToBeUploaded("SinglePage");
    }

    [When(@"the estimator uploads multiple page drawing")]
    public void WhenTheEstimatorUploadsMultiplePageDrawing()
    {
      _drawingsHelper.UploadAnyDrawings(new List <(string fileName, FileExtension)>
      {
        (canvasDrawings.multiPageDrawing1, FileExtension.Png),
        (canvasDrawings.multiPageDrawing2, FileExtension.Png),
        (canvasDrawings.multiPageDrawing3, FileExtension.Png),
        (canvasDrawings.multiPageDrawing4, FileExtension.Png),
      });
      _drawingsHelper.WaitForAllDrawingsToBeUploaded("MultiPageDrawings");
    }

    [When(@"the estimator expands the Scale dropdown")]
    public void WhenIExpandTheScaleDropdown()
    {
      _drawingsPage.ClickDrawingScaleDropdownByIndex(1);
    }

    [Then(@"The default list of (.*) scales is present")]
    public void ThenTheDefaultListOfScalesIsPresent(string unitOfMeasure)
    {
      
      string[] ImperialDefaultScales = imperialDefaultScales.imperialDefaultScale;
      string[] MetricDefaultScales = metricDefaultScales.metricDefaultScales;

      _drawingsPage.ClickNonActivatedScalesComboBox();
      _drawingsPage.ClickDrawingScaleDropdownByIndex(0);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(ImperialDefaultScales, _drawingsHelper.ReturnTextDrawingPageScaleDropdownOptions());
          break;
        case "Metric (centimeters, meters)":
          Assert.Equal(MetricDefaultScales, _drawingsHelper.ReturnTextDrawingPageScaleDropdownOptions());
          break;
        default:
          break;
      }
    }

    [When(@"the estimator leaves and then returns to the Drawings page")]
    public void WhenILeaveAndThenReturnToTheDrawingsPage()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
    }

    [Then(@"Scale assigned to single drawing for (.*) is retained")]
    public void ThenScaleAssignedToSingleDrawingForIsRetained(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialScales.oneEighthToOne, _drawingsPage.ReturnTextAssignedDrawingScale(0));
          break;
        case "Metric (centimeters, meters)":
          Assert.Equal(metricScales.oneTo500, _drawingsPage.ReturnTextAssignedDrawingScale(0));
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator sets scale for all drawings for (.*)")]
    public void WhenTheEstimatorSetsScaleForAllDrawingsFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _drawingsHelper.SetSingleScaleMultipleDrawings(14);
          break;
        case "Metric (centimeters, meters)":
          _drawingsHelper.SetSingleScaleMultipleDrawings(13);
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"Scale assigned to multiple drawings is retained for (.*)")]
    public void ThenScaleAssignedToMultipleDrawingsIsRetainedFor(string unitOfMeasure)
    {
      string[] AssignedImperialScale = { imperialScales.oneEighthToOne, imperialScales.oneEighthToOne, imperialScales.oneEighthToOne, imperialScales.oneEighthToOne };
      string[] AssignedMetricScale = { metricScales.oneTo500, metricScales.oneTo500, metricScales.oneTo500, metricScales.oneTo500 };

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(AssignedImperialScale, _drawingsHelper.ReturnScaleTextAllDrawings());
          break;
        case "Metric (centimeters, meters)":
          Assert.Equal(AssignedMetricScale, _drawingsHelper.ReturnScaleTextAllDrawings());
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"The set scale button is disabled")]
    public void ThenTheSetScaleButtonIsDisabled()
    {
      Assert.True(_drawingsPage.IsSetScaleButtonDisabledVisible());
    }
  }
}
