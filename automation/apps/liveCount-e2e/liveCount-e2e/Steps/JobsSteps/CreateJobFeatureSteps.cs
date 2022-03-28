using liveCount_e2e.Helper;
using liveCount_e2e.Pages;
using Shouldly;
using TechTalk.SpecFlow;
using System.Threading;
using System;

namespace liveCount_e2e.Steps.JobsSteps
{
  [Binding]
  public class CreateJobFeatureSteps
  {
    private JobsHelper _jobsHelper;
    private JobsPage _jobsPage;
    private CreateJobPopUpPage _createJobPopUpPage;

    public CreateJobFeatureSteps
      (
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      CreateJobPopUpPage createJobPopUpPage
      )
    {
      _jobsHelper = jobsHelper;
      _jobsPage = jobsPage;
      _createJobPopUpPage = createJobPopUpPage;
    }

    [Given(@"the user deletes all existing jobs")]
    public void GivenTheUserDeletesAllExistingJobs()
    {
      _jobsHelper.DeleteAllJobs();
    }

    [When(@"the user creates a new job without name")]
    public void WhenTheUserCreatesANewJobWithoutName()
    {
      _jobsPage.IsCreateJobButtonDisplayed();
      _jobsPage.ClickCreateJobButton();
      _createJobPopUpPage.IsCreateProjectPopUpDisplayed();
      _createJobPopUpPage.ClickCreateButton();
    }

    [Then(@"failed validation message is presented")]
    public void ThenFailedValidationMessageIsPresented()
    {
      _createJobPopUpPage.ReturnTextJobNameFieldValidationMessage().ShouldBe("Name is required");
    }

    [When(@"the user creates a new (.*) job")]
    public void WhenTheUserCreatesANewJob(string unitOfMeasure)
    {
      _jobsHelper.CreateJob(unitOfMeasure);
    }

    [Then(@"the created job is present in jobs list")]
    public void ThenTheCreatedJobIsPresentInJobsList()
    {
      Thread.Sleep(1000);
      _jobsPage.IsFirstJobDisplayed().ShouldBe(true);
    }

    [Then(@"the created date is defined")]
    public void ThenTheCreatedDateIsDefined()
    {
      var dateTime = DateTime.Now;
      string date = dateTime.ToString("MM/dd/yyyy");
      _jobsPage.ReturnTextCreatedDate().ShouldContain(date);
    }

  }
}
