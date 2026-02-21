using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.JobsSteps
{
  [Binding]
  public class DeleteJobFeatureSteps
  {
    private DeleteJobPopUpPage _deleteJobPopUpPage;
    private DrawingsPage _drawingsPage;
    private JobsHelper _jobsHelper;
    private JobsPage _jobsPage;
    private Spinners _spinners;

    public DeleteJobFeatureSteps
      (
      DeleteJobPopUpPage deleteJobPopUpPage,
      DrawingsPage drawingsPage,
      JobsHelper jobsHelper,
      JobsPage jobsPage,
      Spinners spinners
      )
    {
      _deleteJobPopUpPage = deleteJobPopUpPage;
      _drawingsPage = drawingsPage;
      _jobsHelper = jobsHelper;
      _jobsPage = jobsPage;
      _spinners = spinners;
    }

    [Then(@"the job is present in list")]
    public void ThenTheJobIsPresentInList()
    {
      Assert.True(_jobsPage.IsFirstJobDisplayed());
    }

    [Then(@"the jobs table is not present")]
    public void ThenTheJobsTableIsNotPresent()
    {
      Assert.True(_jobsPage.NoJobsCardDisplayed());
    }

    [Then(@"the user cancels the deletion of the job")]
    public void ThenTheUserCancelsTheDeletionOfTheJob()
    {
      _spinners.WaitForBigBlueSpinnerToBeVisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _drawingsPage.WaitForVisibilityOfAddDrawingsButton();
      _jobsPage.ClickAllJobsButton();
      _jobsPage.ClickFirstJobDisplayed();
      _jobsPage.ClickDeleteJobButton();
      _deleteJobPopUpPage.ClickCancelJobDelete();
    }

    [Then(@"the user completes the deletion of the job")]
    public void ThenTheUserCompletesTheDeletionOfTheJob()
    {
      _spinners.WaitForBigBlueSpinnerToBeVisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _drawingsPage.WaitForVisibilityOfAddDrawingsButton();
      _jobsPage.ClickAllJobsButton();
      _jobsPage.WaitIsFirstJobDisplayed();

      if (_jobsPage.IsFirstJobDisplayed())
      {
        _jobsHelper.DeleteAllJobs();
      }
    }
  }
}
