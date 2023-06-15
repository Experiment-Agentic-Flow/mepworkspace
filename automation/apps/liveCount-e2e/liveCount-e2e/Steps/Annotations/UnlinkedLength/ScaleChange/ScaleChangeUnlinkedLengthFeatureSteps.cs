using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.Canvas;
using liveCount_e2e.TestData.UnlinkedLength.ScaleChange;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;


namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.ScaleChange
{
  [Binding]
  class ScaleChangeUnlinkedLengthFeatureSteps
  {
    DrawingScale imperialScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    DrawingScale metricScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[1];
    ImperialLengthScaleChange imperialLengthScaleChange = JsonConvert.DeserializeObject<List<ImperialLengthScaleChange>>(File.ReadAllText(@"TestData/UnlinkedLength/ScaleChange/Imperial.json"))[0];
    MetricLengthScaleChange metricLengthScaleChange = JsonConvert.DeserializeObject<List<MetricLengthScaleChange>>(File.ReadAllText(@"TestData/UnlinkedLength/ScaleChange/Metric.json"))[0];
    CanvasCoordinates xy450CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[15];
    CanvasCoordinates xy700CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[16];
    CanvasCoordinates xy900CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[17];

    private CanvasScaleHelper _canvasScaleHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    public ScaleChangeUnlinkedLengthFeatureSteps
      (
        CanvasScaleHelper canvasScaleHelper,
        CanvasSetupHelper canvasSetupHelper,
        DrawingsHelper drawingsHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        WaitHelper waitHelper
      )
    {
      _canvasScaleHelper = canvasScaleHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    [Then(@"the estimator validates the unlinked three segment length updated quantities via canvas scale change for '([^']*)'")]
    [Then(@"the estimator validates the linked three segment length updated quantities via canvas scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheUnlinkedThreeSegmentLengthUpdatedQuantitiesViaCanvasScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialLengthScaleChange.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperialLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperialLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricLengthScaleChange.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metricLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metricLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator modifies the drawing scale via the drawings page for '([^']*)'")]
    public void WhenTheEstimatorModifiesTheDrawingScaleViaTheDrawingsPageFor(string unitOfMeasure)
    {
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _drawingsHelper.ClickScaleDropdownUpdateScale(0, imperialScales.threeSixteenthToOne);
          break;
        case "Metric (centimeters, meters)":
          _drawingsHelper.ClickScaleDropdownUpdateScale(0, metricScales.oneTo1000);
          break;
        default:
          break;
      }
      _canvasSetupHelper.LaunchCanvasSetActualSize();
    }

    [Then(@"the estimator validates the unlinked three segment length updated quantities via drawings page scale change for '([^']*)'")]
    [Then(@"the estimator validates the linked three segment length updated quantities via drawings page scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheUnlinkedThreeSegmentLengthUpdatedQuantitiesViaDrawingsPageScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialLengthScaleChange.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperialLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperialLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricLengthScaleChange.totalLengthOneTo1000, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metricLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metricLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator modifies the drawing scale via canvas scale calibration")]
    public void WhenTheEstimatorModifiesTheDrawingScaleViaCanvasScaleCalibration()
    {
      int[] xyCoords = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      _canvasScaleHelper.CalibrateDrawingScale(xyCoords, "100");
    }

    [Then(@"the estimator validates the unlinked three segment length calibrated scale quantities via Annotation Properties Side Panel for '([^']*)'")]
    [Then(@"the estimator validates the linked three segment length calibrated scale quantities via Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheUnlinkedThreeSegmentLengthCalibratedScaleQuantitiesViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialLengthScaleChange.totalLengthCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperialLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperialLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricLengthScaleChange.totalLengthCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metricLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metricLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}
