using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.MeasurementSummary
{
  [Binding]
  internal class MeasurementSummaryFeatureSteps
  {
    #region Private Variables

    private AreaHelper _areaHelper;
    private CanvasMeasurementSummaryHelper _canvasMeasurementSummaryHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private ManualCountHelper _manualCountHelper;
    private MeasurementSummaryHelper _measurementSummaryHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private CanvasToasterMessages downloadMeasurementSummary = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[7];

    #endregion Data

    #region Constructor

    public MeasurementSummaryFeatureSteps
     (
     AreaHelper areaHelper,
     CanvasMeasurementSummaryHelper canvasMeasurementSummaryHelper,
     CanvasSetupHelper canvasSetupHelper,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     FileDownloadHelper downloadHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     JobsPage jobsPage,
     ManualCountHelper manualCountHelper,
     WaitHelper waitHelper,
     MeasurementSummaryHelper measurementSummaryHelper
     )
    {
      _areaHelper = areaHelper;
      _canvasMeasurementSummaryHelper = canvasMeasurementSummaryHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _manualCountHelper = manualCountHelper;
      _waitHelper = waitHelper;
      _measurementSummaryHelper = measurementSummaryHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the excel file contents")]
    public void ThenTheEstimatorValidatesTheExcelFileContents()
    {
      _measurementSummaryHelper.ValidateExcelFileContents();
    }

    [Then(@"the estimator validates the measurement summary is downloaded")]
    public void ThenTheEstimatorValidatesTheMeasurementSummaryIsDownloaded()
    {
      _measurementSummaryHelper.ValidateMeasurementSummaryIsDownloaded();
    }

    [Then(@"the estimator validates the unlinked length in the measurement summary")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthInTheMeasurementSummary()
    {
      var options = new MeasurementSummaryOptions
      {
        IncludeLayer = true,
        IncludeLength = true
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedLayer: "ExpectedLayerValue",
          expectedLength: "ExpectedLengthValue"
      );
    }

    [When(@"the estimator downloads the measurement summary with annotations")]
    public void WhenTheEstimatorDownloadsTheMeasurementSummaryWithAnnotations()
    {
      PointCoords[] xyLengthCoords = { new(85, 85), new(200, 200) };
      PointCoords[] xyCountCoords = { new(100, 100), new(200, 100), new PointCoords(300, 100) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyLengthCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(xyCountCoords);
      _areaHelper.DrawUnlinkedArea();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryToolbarButton();
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryDownloadButton();
    }

    #region
    #endregion
  }
}
