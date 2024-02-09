using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.core.Values;
using liveCount_e2e.TestData.DrawingData;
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
  internal class DrawingsPageSetScaleFeatureSteps
  {
    private DrawingsHelper _drawingsHelper;

    private DrawingsPage _drawingsPage;

    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    private WaitHelper _waitHelper;

    // Data
    private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];

    private DefaultDrawingScales imperialDefaultScales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[0];
    private DrawingScale imperialScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    private DefaultDrawingScales metricDefaultScales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[1];
    private DrawingScale metricScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[1];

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

    [Then(@"The set scale button is disabled")]
    public void ThenTheSetScaleButtonIsDisabled()
    {
      Assert.True(_drawingsPage.IsSetScaleButtonDisabledVisible());
    }

    [When(@"the estimator expands the Scale dropdown")]
    public void WhenIExpandTheScaleDropdown()
    {
      _drawingsPage.ClickDrawingScaleDropdownByIndex(1);
    }

    [When(@"the estimator leaves and then returns to the Drawings page")]
    public void WhenILeaveAndThenReturnToTheDrawingsPage()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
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

    [When(@"the estimator uploads multiple page drawing")]
    public void WhenTheEstimatorUploadsMultiplePageDrawing()
    {
      _drawingsHelper.UploadDrawingsAndWaitToBeUploaded(new List<(string fileName, FileExtension)>
      {
        (drawings.multiPageDrawing1, FileExtension.Png),
        (drawings.multiPageDrawing2, FileExtension.Png),
        (drawings.multiPageDrawing3, FileExtension.Png),
        (drawings.multiPageDrawing4, FileExtension.Png),
      });
    }

    [When(@"the estimator uploads single page drawing")]
    public void WhenTheEstimatorUploadsSinglePageDrawing()
    {
      _drawingsHelper.UploadAnyDrawing(drawings.singlePageDrawing, FileExtension.Png);
      _drawingsHelper.WaitForDrawingToBeUploaded(drawings.singlePageDrawing);
    }
  }
}
