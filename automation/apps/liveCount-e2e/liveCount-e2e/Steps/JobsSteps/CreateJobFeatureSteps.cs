using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using TechTalk.SpecFlow;
using System;
using Xunit;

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

    [Given(@"the estimator deletes all existing jobs")]
    public void GivenTheUserDeletesAllExistingJobs()
    {
      _jobsHelper.DeleteAllJobs();
    }

    [When(@"the estimator creates a new job without name")]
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
      Assert.Equal("Name is required", _createJobPopUpPage.ReturnTextJobNameFieldValidationMessage());
    }

    [When(@"the estimator creates a new (.*) job")]
    public void WhenTheUserCreatesANewJob(string unitOfMeasure)
    {
      _jobsHelper.CreateJob(unitOfMeasure);
    }

    [Then(@"the created job is present in jobs list")]
    public void ThenTheCreatedJobIsPresentInJobsList()
    {
      Assert.Equal(_jobsHelper.JobName, _jobsHelper.ReturnJobNameByIndex());
    }

    [Then(@"the created date is defined")]
    public void ThenTheCreatedDateIsDefined()
    {
      var dateTime = DateTime.Now;
      string date = dateTime.ToString("MM/dd/yyyy");
      Assert.Contains(date, _jobsPage.ReturnTextCreatedDate());
    }
  }
}
