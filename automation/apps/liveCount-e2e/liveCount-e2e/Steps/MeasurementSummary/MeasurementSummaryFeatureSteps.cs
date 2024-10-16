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
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private DownloadHelper _downloadHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private JobsPage _jobsPage;
    private ManualCountHelper _manualCountHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private CanvasToasterMessages downloadMeasurementSummary = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[7];

    #endregion Data

    #region Constructor

    public MeasurementSummaryFeatureSteps
     (
     AreaHelper areaHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     DownloadHelper downloadHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     JobsPage jobsPage,
     ManualCountHelper manualCountHelper,
     WaitHelper waitHelper
     )
    {
      _areaHelper = areaHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _downloadHelper = downloadHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _jobsPage = jobsPage;
      _manualCountHelper = manualCountHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the excel file contents")]
    public void ThenTheEstimatorValidatesTheExcelFileContents()
    {
      // Sources
      // https://zetcode.com/csharp/excel/
      // https://stackoverflow.com/questions/29655498/reading-from-excel-file-using-closedxml

      // Set the expected file name with date suffix
      string dateSuffix = DateTime.Now.ToString("yyyyMMdd");
      string fileName = _jobsPage.ReturnJobNameTextHeader();
      string expectedFileName = $"{fileName}_{dateSuffix}.xlsx";

      // expected values for each row : note Row 1 is the header row and omitted
      List<List<string>> expectedRowValues = new List<List<string>>
    {
        new List<string> { "Default", "Unlinked", "Area", "53.9733", "Feet", "SinglePage", "lcselenium@trimbleautomation.com trimbleautomation.com" },
        new List<string> { "Default", "Linked", "Length", "8.67", "Feet", "SinglePage", "lcselenium@trimbleautomation.com trimbleautomation.com" },
        new List<string> { "Default", "Unlinked", "Count", "3", "Ea", "SinglePage", "lcselenium@trimbleautomation.com trimbleautomation.com" },
    };

      for (int i = 0; i < expectedRowValues.Count; i++)
      {
        // Read the actual row values from the Excel file, starting at row 2
        List<string> actualRowValues = _downloadHelper.ReadExcelRowValues(expectedFileName, "Annotations", i + 2);

        Assert.Equal(expectedRowValues[i], actualRowValues);
      }
    }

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
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryDownloadButton();
    }
  }
}
