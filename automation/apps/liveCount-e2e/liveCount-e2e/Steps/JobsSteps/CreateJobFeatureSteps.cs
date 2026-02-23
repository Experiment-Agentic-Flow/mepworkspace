using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using TechTalk.SpecFlow;
using System;
using Xunit;
using MEP.automation.core.Values;
using MEP.automation.core.Helpers;

namespace liveCount_e2e.Steps.JobsSteps
{
  [Binding]
  public class CreateJobFeatureSteps
  {
    private CreateJobPopUpPage _createJobPopUpPage;
    private JobsHelper _jobsHelper;
    private JobsPage _jobsPage;
    private WaitHelper _waitHelper;

    public CreateJobFeatureSteps
      (
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      CreateJobPopUpPage createJobPopUpPage,
      WaitHelper waitHelper
      )
    {
      _jobsHelper = jobsHelper;
      _jobsPage = jobsPage;
      _createJobPopUpPage = createJobPopUpPage;
      _waitHelper = waitHelper;
    }

    [Given(@"the estimator deletes all existing jobs")]
    public void GivenTheUserDeletesAllExistingJobs()
    {
      _jobsHelper.DeleteAllJobs();
    }

    [Then(@"failed validation message is presented")]
    public void ThenFailedValidationMessageIsPresented()
    {
      Assert.Equal("Name is required", _createJobPopUpPage.ReturnTextJobNameFieldValidationMessage());
    }

    [Then(@"the created date is defined")]
    public void ThenTheCreatedDateIsDefined()
    {
      var dateTime = DateTime.Now;
      string date = dateTime.ToString("MM/dd/yyyy");
      Assert.Contains(date, _jobsPage.ReturnTextCreatedDate());
    }

    [Then(@"the created job is present in jobs list")]
    public void ThenTheCreatedJobIsPresentInJobsList()
    {
      Assert.Equal(_jobsHelper.JobName, _jobsHelper.ReturnJobNameByIndex());
    }

    [Then(@"the estimator validates the job was created by the name")]
    public void ThenTheEstimatorValidatesTheJobWasCreatedByTheName()
    {
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      Assert.Equal(_jobsHelper.JobName, _jobsPage.ReturnJobNameTextHeader());
    }

    [When(@"the estimator creates a new job")]
    public void WhenTheEstimatorCreatesANewJob()
    {
      var unitOfMeasure = "Imperial (feet, inches)";

      _jobsHelper.CreateJob(unitOfMeasure);
    }

    [When(@"the estimator creates a new job without name")]
    public void WhenTheUserCreatesANewJobWithoutName()
    {
      _jobsPage.IsCreateJobButtonDisplayed();
      _jobsPage.ClickCreateJobButton();
      _createJobPopUpPage.IsCreateProjectPopUpDisplayed();
      _createJobPopUpPage.ClickCreateButton();
    }
  }
}
