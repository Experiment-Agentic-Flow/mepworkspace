using liveCount_e2e.Helper;
using liveCount_e2e.Pages;
using Shouldly;
using TechTalk.SpecFlow;
using System.Threading;

namespace liveCount_e2e.Steps.JobsSteps
{
  [Binding]
  public class DeleteJobFeatureSteps
  {
    private JobsHelper _jobsHelper;
    private JobsPage _jobsPage;
    private DeleteJobPopUpPage _deleteJobPopUpPage;

    public DeleteJobFeatureSteps
      (
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      DeleteJobPopUpPage deleteJobPopUpPage
      )
    {
      _jobsHelper = jobsHelper;
      _jobsPage = jobsPage;
      _deleteJobPopUpPage = deleteJobPopUpPage;
    }

    [Then(@"the user cancels the deletion of the job")]
    public void ThenTheUserCancelsTheDeletionOfTheJob()
    {
      _jobsPage.ClickFirstJobDisplayed();
      _jobsPage.ClickDeleteJobButton();
      _deleteJobPopUpPage.ClickCancelJobDelete();
    }

    [Then(@"the job is present in list")]
    public void ThenTheJobIsPresentInList()
    {
      _jobsPage.IsFirstJobDisplayed().ShouldBe(true);
    }

    [Then(@"the user completes the deletion of the job")]
    public void ThenTheUserCompletesTheDeletionOfTheJob()
    {
      _jobsPage.ClickFirstJobDisplayed();
      _jobsPage.ClickDeleteJobButton();
      _deleteJobPopUpPage.ClickConfirmJobDelete();
    }

    [Then(@"the jobs table is not present")]
    public void ThenTheJobsTableIsNotPresent()
    {
      Thread.Sleep(1000);
      _jobsPage.IsFirstJobDisplayed().ShouldBe(false);
    }


  }
}
