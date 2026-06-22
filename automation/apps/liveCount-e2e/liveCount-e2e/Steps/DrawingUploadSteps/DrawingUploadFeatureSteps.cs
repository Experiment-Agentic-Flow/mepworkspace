using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.documentManager.Helper;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingUploadSteps
{
  [Binding]
  public class DrawingUploadFeatureSteps
  {
    private CanvasSetupHelper _canvasSetupHelper;
    private DocumentManagerHelper _documentManagerHelper;
    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
    private JobsHelper _jobsHelper;
    private JobsPage _jobsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public DrawingUploadFeatureSteps
      (
      CanvasSetupHelper canvasSetupHelper,
      DocumentManagerHelper documentManagerHelper,
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _documentManagerHelper = documentManagerHelper;
      _jobsPage = jobsPage;
      _jobsHelper = jobsHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    [Given(@"the estimator creates a new (.*) job")]
    public void GivenTheUserCreatesANewJob(string unitOfMeasure)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _jobsHelper.CreateJob(unitOfMeasure);
      _jobsPage.IsFirstJobDisplayed();
      _jobsPage.ClickFirstJobDisplayed();
      _jobsPage.DoubleClickFirstJobDisplayed();
    }

    [Then(@"the named drawings populate the drawings list")]
    public void ThenTheNamedDrawingsPopulateTheDrawingsList()
    {
      string[] ExpectedDrawingNames = { "MultiPageDrawing1", "MultiPageDrawing2", "MultiPageDrawing3", "MultiPageDrawing4" };
      Assert.Equal(ExpectedDrawingNames, _drawingsHelper.ReturnTextActualDrawingNames());
    }

    [Then(@"the single page pdf drawing populates the drawings list")]
    public void ThenTheSinglePagePdfDrawingPopulatesTheDrawingsList()
    {
      Assert.Equal("SinglePage", _drawingsPage.ReturnTextDrawingName(0));
    }

    [Then(@"the single tif drawing populates the drawings list")]
    public void ThenTheSingleTifDrawingPopulatesTheDrawingsList()
    {
      Assert.Equal("SingleTifPage", _drawingsPage.ReturnTextDrawingName(0));
    }

    [Then(@"the uploaded date is defined")]
    public void ThenTheUploadedDateIsDefined()
    {
      DateTime date = DateTime.Now;
      string uploadedDate = date.ToString("'Uploaded 'MM/dd/yyyy");
      Assert.Equal(uploadedDate, _drawingsPage.ReturnTextUploadedDate(0));
    }

    [Then(@"the uploaded date is defined for each drawing")]
    public void ThenTheUploadedDateIsDefinedForEachDrawing()
    {
      DateTime date = DateTime.Now;
      string uploadedDate = date.ToString("'Uploaded 'MM/dd/yyyy");
      string[] ExpectedUploadedDate = { uploadedDate, uploadedDate, uploadedDate, uploadedDate };
      Assert.Equal(ExpectedUploadedDate, _drawingsHelper.ReturnTextActualUploadedDate());
    }

    [When(@"the estimator uploads multiple page drawing")]
    public void WhenTheEstimatorUploadsMultiplePageDrawing()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
    }

    [When(@"the estimator uploads single page drawing from document manager")]
    public void WhenTheEstimatorUploadsSinglePageDrawingFromDocumentManager()
    {
      _canvasSetupHelper.CreateJobWithTrimbleConnect();
      _documentManagerHelper.UploadDrawingToDocumentManager("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _drawingsHelper.UploadFromDocumentManagerToJob("SinglePage");
    }

    [When(@"the estimator uploads single page pdf drawing")]
    public void WhenTheEstimatorUploadsSinglePagePdfDrawing()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
    }

    [When(@"the estimator uploads single tif drawing")]
    public void WhenTheEstimatorUploadsSingleTifDrawing()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SingleTifPage", FileExtension.Tif);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
    }
  }
}
