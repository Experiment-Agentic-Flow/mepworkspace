using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helpers;
using MEP.automation.drawingCompare.Pages;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingDownload
{
  [Binding]
  public class DrawingDownloadFeatureSteps
  {
    #region Data

    private CanvasToasterMessages downloadDrawing = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[4];

    #endregion Data

    #region Private Variables

    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private JobsPage _jobsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public DrawingDownloadFeatureSteps
     (
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     DrawingsPage drawingsPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     JobsPage jobsPage,
     WaitHelper waitHelper
     )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingsPage = drawingsPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _jobsPage = jobsPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Scenario: Download Active Drawing on Canvas

    [Then(@"the estimator validates the drawing is downloaded from the canvas")]
    public void ThenTheEstimatorValidatesTheDrawingIsDownloadedFromTheCanvas()
    {
      var driver = _canvasToasterPage.WebDriver;

      // Wait for the toaster message to appear - validate text
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(downloadDrawing.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());

      // Set the expected file name
      string fileName = "SinglePage.pdf";

      // Wait for the file to be downloaded
      bool isFileDownloaded = FileDownloadHelper.WaitForFileDownload(fileName, driver);
      Assert.True(isFileDownloaded, "The expected file was not downloaded within the 1 minute timeout period.");

      // Get the file size in KB and validate it
      var fileSizeInKb = FileDownloadHelper.GetDownloadedFileSizeInKb(fileName, driver);

      // Actual file size is 60.9 KB, but sometimes it can be 61 KB on linux due to rounding
      Assert.True(fileSizeInKb == 53 || fileSizeInKb == 54);
    }

    [When(@"the estimator downloads the active drawing with annotations from the canvas")]
    public void WhenTheEstimatorDownloadsTheActiveDrawingWithAnnotationsFromTheCanvas()
    {
      PointCoords[] xyCoordsLength = { new(85, 85), new(100, 85), new(100, 200), new(250, 200) };
      PointCoords[] xyCoordsCount = { new(300, 85), new(350, 85), new(400, 200), new(450, 200) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyCoordsLength);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedManualCount", xyCoordsCount);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickDrawingDownloadButton();
    }

    #endregion Scenario: Download Active Drawing on Canvas

    #region Scenario: Download Multiple Drawings from the Drawings Page

    [Then(@"the estimator validates the drawings are downloaded from the drawings page")]
    public void ThenTheEstimatorValidatesTheDrawingsAreDownloadedFromTheDrawingsPage()
    {
      var driver = _canvasToasterPage.WebDriver;

      // Set the expected file name with .zip extension
      string jobName = _jobsPage.ReturnJobNameTextHeader();
      string fileName = $"{jobName}.zip";

      // Wait for the file to be downloaded
      bool isFileDownloaded = FileDownloadHelper.WaitForFileDownload(fileName, driver);
      Assert.True(isFileDownloaded, "The expected file was not downloaded within the 1 minute timeout period.");

      // Get the file size in KB and validate it
      var fileSizeInKb = FileDownloadHelper.GetDownloadedFileSizeInKb(fileName, driver);
      Assert.Equal(1945, fileSizeInKb);
    }

    [When(@"the estimator downloads multiple drawings from the drawings page")]
    public void WhenTheEstimatorDownloadsMultipleDrawingsFromTheDrawingsPage()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickDownloadDrawingsButton();
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickDownloadDrawingWithOptionsButton();
    }

    #endregion Scenario: Download Multiple Drawings from the Drawings Page
  }
}
