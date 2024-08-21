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

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private JobsPage _jobsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private CanvasToasterMessages downloadMeasurementSummary = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[7];

    #endregion Data

    #region Constructor

    public MeasurementSummaryFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     JobsPage jobsPage,
     WaitHelper waitHelper
     )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _jobsPage = jobsPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the measurement summary is downloaded")]
    public void ThenTheEstimatorValidatesTheMeasurementSummaryIsDownloaded()
    {
      // Wait for the toaster message to appear - Validate Text
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(downloadMeasurementSummary.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());

      // Set the expected file name with date suffix
      string dateSuffix = DateTime.Now.ToString("yyyyMMdd");
      string fileName = _jobsPage.ReturnJobNameTextHeader();
      string expectedFileName = $"{fileName}_{dateSuffix}.xlsx";

      // Wait for the file to be downloaded
      bool isFileDownloaded = DownloadHelper.WaitForFileDownload(expectedFileName);
      Assert.True(isFileDownloaded, "The expected file was not downloaded within the 1 minute timeout period.");

      // Get the file size in KB and validate it
      var fileSizeInKb = DownloadHelper.GetDownloadedFileSizeInKb(expectedFileName);
      Assert.Equal(4, fileSizeInKb);
    }

    [When(@"the estimator downloads the measurement summary with linked length annotation")]
    public void WhenTheEstimatorDownloadsTheMeasurementSummaryWithLinkedLengthAnnotation()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(200, 200)
      };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryDownloadButton();
    }
  }
}
