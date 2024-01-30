using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Pages;
using MEP.automation.documentManager.Helper;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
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

    public DrawingUploadFeatureSteps
      (
      CanvasSetupHelper canvasSetupHelper,
      DocumentManagerHelper documentManagerHelper,
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      Spinners spinner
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
    }

    [Given(@"the estimator creates a new (.*) job")]
    public void GivenTheUserCreatesANewJob(string unitOfMeasure)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      if (_jobsPage.IsFirstJobDisplayed())
      {
        _jobsHelper.DeleteAllJobs();
      }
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

    [Then(@"the single page drawing populates the drawings list")]
    public void ThenTheSinglePageDrawingPopulatesTheDrawingsList()
    {
      Assert.Equal("SinglePage", _drawingsPage.ReturnTextDrawingName(0));
    }

    [Then(@"the uploaded date is defined")]
    public void ThenTheUploadedDateIsDefined()
    {
      DateTime date = DateTime.Now;
      string uploadedDate = date.ToString("MM/dd/yyyy");
      Assert.Equal(uploadedDate, _drawingsPage.ReturnTextUploadedDate(0));
    }

    [Then(@"the uploaded date is defined for each drawing")]
    public void ThenTheUploadedDateIsDefinedForEachDrawing()
    {
      DateTime date = DateTime.Now;
      string uploadedDate = date.ToString("MM/dd/yyyy");
      string[] ExpectedUploadedDate = { uploadedDate, uploadedDate, uploadedDate, uploadedDate };
      Assert.Equal(ExpectedUploadedDate, _drawingsHelper.ReturnTextActualUploadedDate());
    }

    [When(@"the estimator uploads single page drawing from document manager")]
    public void WhenTheEstimatorUploadsSinglePageDrawingFromDocumentManager()
    {
      _canvasSetupHelper.CreateJobWithTrimbleConnect();
      _documentManagerHelper.UploadDrawingToDocumentManager("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _documentManagerHelper.UploadFromDocumentManagerToJob("SinglePage");
    }
  }
}
