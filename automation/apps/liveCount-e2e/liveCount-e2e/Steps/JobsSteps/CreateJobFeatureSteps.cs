using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using Shouldly;
using TechTalk.SpecFlow;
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

    [Given(@"the estimator deletes all existing jobs")]
    public void GivenTheUserDeletesAllExistingJobs()
    {
      // *** 4/18/2022 - This is to be commented out as the LCN logins are under the company ROBCO.
      // *** Until the logins are moved to a separate company (pending), this method could potentially delete dev jobs and should not be used
      //_jobsHelper.DeleteAllJobs();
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
      _createJobPopUpPage.ReturnTextJobNameFieldValidationMessage().ShouldBe("Name is required");
    }

    [When(@"the estimator creates a new (.*) job")]
    public void WhenTheUserCreatesANewJob(string unitOfMeasure)
    {
      _jobsHelper.CreateJob(unitOfMeasure);
    }

    [Then(@"the created job is present in jobs list")]
    public void ThenTheCreatedJobIsPresentInJobsList()
    {
      _jobsHelper.ReturnJobNameByIndex().ShouldBe(_jobsHelper.JobName);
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
