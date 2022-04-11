
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using liveCount_e2e.Pages;
using liveCount_e2e.Helper;
using TechTalk.SpecFlow;
using Shouldly;
using System;
using System.Threading;

namespace liveCount_e2e.Steps.DrawingUploadSteps
{
  [Binding]
  public class DrawingUploadFeatureSteps
  {
    private JobsPage _jobsPage;
    private JobsHelper _jobsHelper;
    private DrawingsPage _drawingsPage;
    private DrawingsHelper _drawingsHelper;

    public DrawingUploadFeatureSteps
      (
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper
      )
    {
      _jobsPage = jobsPage;
      _jobsHelper = jobsHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
    }

    [Given(@"the user creates a new (.*) job")]
    public void GivenTheUserCreatesANewJob(string unitOfMeasure)
    {
      _jobsHelper.CreateJob(unitOfMeasure);
      Thread.Sleep(2000);
      _jobsPage.DoubleClickFirstJobDisplayed();
    }

    [When(@"the user uploads a (.*) with (.*)")]
    public void WhenTheUserUploadsAWith(string drawing, int pages)
    {
      _drawingsHelper.UploadAnyPdfDrawing(drawing);
      _drawingsHelper.WaitForAllDrawingsToBeUploaded(pages);
    }

    [Then(@"the named (.*) populates the drawings list")]
    public void ThenTheNamedPopulatesTheDrawingsList(string drawing)
    {
      _drawingsPage.ReturnTextDrawingName(0).ShouldBe(drawing);
    }

    [Then(@"the uploaded date is defined")]
    public void ThenTheUploadedDateIsDefined()
    {
      DateTime date = DateTime.Now;
      string uploadedDate = date.ToString("MM/dd/yyyy");
      _drawingsPage.ReturnTextUploadedDate(0).ShouldBe(uploadedDate);
    }

    [Then(@"the named drawings populate the drawings list")]
    public void ThenTheNamedDrawingsPopulateTheDrawingsList()
    {
      //_drawingsHelper.ReturnTextAllDrawingNames().ShouldBe("FML");
    }

    [Then(@"the uploaded date is defined for each drawing")]
    public void ThenTheUploadedDateIsDefinedForEachDrawing()
    {
      //_drawingsHelper.ReturnTextAllUploadDates().ShouldBe("FML");
    }


  }
}
