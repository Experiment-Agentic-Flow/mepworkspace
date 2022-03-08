using liveCount_e2e.Helper;
using liveCount_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using Shouldly;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Login
{
  [Binding]
  public class CreateJobFeatureSteps
  {
    private WebDriverManager _webDriverManager;
    private JobsHelper _jobsHelper;
    private JobsPage _jobsPage;
    private CreateJobPopUpPage _createJobPopUpPage;

    public CreateJobFeatureSteps
      (
      WebDriverManager webDriverManager,
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      CreateJobPopUpPage createJobPopUpPage
      )
    {
      _webDriverManager = webDriverManager;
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
 
    }

    [Then(@"the created date is defined")]
    public void ThenTheCreatedDateIsDefined()
    {
    
    }



  }
}
