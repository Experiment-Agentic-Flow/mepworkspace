
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.Helper;
using TechTalk.SpecFlow;
using System;
using Xunit;
using MEP.automation.core.Helpers;

namespace liveCount_e2e.Steps.DrawingUploadSteps
{
  [Binding]
  public class DrawingUploadFeatureSteps
  {
    private JobsPage _jobsPage;
    private JobsHelper _jobsHelper;
    private DrawingsPage _drawingsPage;
    private DrawingsHelper _drawingsHelper;
    private ProjectsPage _projectsPage;
    private WaitHelper _waitHelper;

    public DrawingUploadFeatureSteps
      (
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      ProjectsPage projectsPage,
      WaitHelper waitHelper
      )
    {
      _jobsPage = jobsPage;
      _jobsHelper = jobsHelper;
      _drawingsPage = drawingsPage;
      _projectsPage = projectsPage;
      _drawingsHelper = drawingsHelper;
      _waitHelper = waitHelper;
    }

    [Given(@"the estimator creates a new (.*) job")]
    public void GivenTheUserCreatesANewJob(string unitOfMeasure)
    {
      _projectsPage.IsJobsWithoutProjectsLinkDisplayed();
      _projectsPage.ClickJobsWithoutProjectsLink();
      _waitHelper.PowerNap("medium");
      _jobsHelper.DeleteAllJobs();
      _waitHelper.PowerNap("medium");
      _jobsHelper.CreateJob(unitOfMeasure);
      _jobsPage.IsFirstJobDisplayed();
      _jobsPage.ClickFirstJobDisplayed();
      _jobsPage.DoubleClickFirstJobDisplayed();
    }

    [When(@"the estimator uploads a (.*)")]
    public void WhenTheEstimatorUploadsA(string drawing)
    {
      _drawingsHelper.UploadAnyPdfDrawing(drawing);
      _drawingsHelper.WaitForAllDrawingsToBeUploaded(drawing);
    }

    [Then(@"the named (.*) populates the drawings list")]
    public void ThenTheNamedPopulatesTheDrawingsList(string drawing)
    {
      Assert.Equal(drawing, _drawingsPage.ReturnTextDrawingName(0));
    }

    [Then(@"the uploaded date is defined")]
    public void ThenTheUploadedDateIsDefined()
    {
      DateTime date = DateTime.Now;
      string uploadedDate = date.ToString("MM/dd/yyyy");
      Assert.Equal(uploadedDate, _drawingsPage.ReturnTextUploadedDate(0));
    }

    [Then(@"the named drawings populate the drawings list")]
    public void ThenTheNamedDrawingsPopulateTheDrawingsList()
    {
      string[] ExpectedDrawingNames = { "4Page Page 1", "4Page Page 2", "4Page Page 3", "4Page Page 4" };
      Assert.Equal(ExpectedDrawingNames, _drawingsHelper.ReturnTextActualDrawingNames());
    }

    [Then(@"the uploaded date is defined for each drawing")]
    public void ThenTheUploadedDateIsDefinedForEachDrawing()
    {
      DateTime date = DateTime.Now;
      string uploadedDate = date.ToString("MM/dd/yyyy");
      string[] ExpectedUploadedDate = { uploadedDate, uploadedDate, uploadedDate, uploadedDate };
      Assert.Equal(ExpectedUploadedDate, _drawingsHelper.ReturnTextActualUploadedDate());
    }
  }
}
