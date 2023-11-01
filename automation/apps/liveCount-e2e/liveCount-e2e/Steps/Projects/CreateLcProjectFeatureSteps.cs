using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Projects
{
  [Binding]
  public class CreateLcProjectFeatureSteps
  {
    public string CancelCreateProjectName = "CancelCreateProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string CancelDeleteProjectName = "CancelDeleteProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string CancelEditProjectName1 = "CancelEditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string CancelEditProjectName2 = "NewCancelEditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string CreateProjectName = "CreateProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string DeleteProjectName = "DeleteProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string EditProjectName1 = "EditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string EditProjectName2 = "NewEditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string OpenProjectName = "OpenProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    private JobsPage _jobsPage;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    private int NoOfProjectsBeforeDeletion, NoOfProjectsAfterDeletion;

    public CreateLcProjectFeatureSteps
      (
      JobsPage jobsPage,
      ProjectHelper projectHelper,
      ProjectsPage projectsPage,
      Spinners spinner)
    {
      _jobsPage = jobsPage;
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
      _spinner = spinner;
    }

    [Then(@"Project is created and displayed in project overview page grid")]
    public void ThenProjectIsCreatedAndDisplayedInProjectOverviewPageGrid()
    {
      Assert.True(_projectsPage.IsProjectDisplayedInGrid(CreateProjectName));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Project is deleted and project details are not displayed in project overview page grid")]
    public void ThenProjectIsDeletedAndProjectDetailsAreNotDisplayedInProjectOverviewPageGrid()
    {
      NoOfProjectsAfterDeletion = _projectsPage.ReturnNumberOfProjects();
      Assert.Equal(NoOfProjectsAfterDeletion, NoOfProjectsBeforeDeletion - 1);
    }

    [Then(@"Project is not deleted and project details are displayed in project overview page grid")]
    public void ThenProjectIsNotDeletedAndProjectDetailsAreDisplayedInProjectOverviewPageGrid()
    {
      Assert.True(_projectsPage.IsProjectDisplayedInGrid(CancelDeleteProjectName));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Project is opened and jobs page is displayed for the project")]
    public void ThenProjectIsOpenedAndJobsPageIsDisplayedForTheProject()
    {
      _jobsPage.IsCreateJobButtonDisplayed();
      Assert.True(_jobsPage.IsCreateJobButtonDisplayed());
      _projectHelper.NavigateToProjects();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Updated project details are displayed in project overview page grid")]
    public void ThenUpdatedProjectDetailsAreDisplayedInProjectOverviewPageGrid()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.IsProjectsPageVisible();
      Assert.True(_projectsPage.IsProjectDisplayedInGrid(EditProjectName2));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Updated project details are not displayed in project overview page grid")]
    public void ThenUpdatedProjectDetailsAreNotDisplayedInProjectOverviewPageGrid()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.WaitUntilCreateButtonVisible();
      Assert.True(_projectsPage.IsProjectDisplayedInGrid(CancelEditProjectName1));
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator click on the project and click on delete icon and click Cancel button in the prompt")]
    public void WhenTheEstimatorClickOnTheProjectAndClickOnDeleteIconAndClickCancelButtonInThePrompt()
    {
      _projectHelper.CreateProject(CancelDeleteProjectName);
      _projectsPage.WaitUntilCreateButtonVisible();
      _projectHelper.NavigateToProjects();
      _projectHelper.CancelDeleteProject(CancelDeleteProjectName);
    }

    [When(@"the estimator click on the project and click on delete icon and click Yes,Delete button in the prompt")]
    public void WhenTheEstimatorClickOnTheProjectAndClickOnDeleteIconAndClickYesDeleteButtonInThePrompt()
    {
      _projectHelper.CreateProject(DeleteProjectName);
      _projectsPage.WaitUntilCreateButtonVisible();
      _projectHelper.NavigateToProjects();
      NoOfProjectsBeforeDeletion = _projectsPage.ReturnNumberOfProjects();
      _projectHelper.DeleteProject(DeleteProjectName);
    }

    [When(@"the estimator click on the project and click on edit icon and update data in the fields and click on cancel button")]
    public void WhenTheEstimatorClickOnTheProjectAndClickOnEditIconAndUpdateDataInTheFieldsAndClickOnCancelButton()
    {
      _projectHelper.CreateProject(CancelEditProjectName1);
      _projectsPage.WaitUntilCreateButtonVisible();
      _projectHelper.NavigateToProjects();
      _projectHelper.CancelEditProject(CancelEditProjectName1, CancelEditProjectName2);
    }

    [When(@"the estimator click on the project and click on edit icon and update data in the fields and click on save button")]
    public void WhenTheEstimatorClickOnTheProjectAndClickOnEditIconAndUpdateDataInTheFieldsAndClickOnSaveButton()
    {
      _projectHelper.CreateProject(EditProjectName1);
      _projectsPage.WaitUntilCreateButtonVisible();
      _projectHelper.NavigateToProjects();
      _projectHelper.EditProject(EditProjectName1, EditProjectName2);
    }

    [When(@"the estimator clicks on Create Project button and enters Project Name and clicks on Create button")]
    public void WhenTheEstimatorClicksOnCreateProjectButtonAndEntersProjectNameAndClicksOnCreateButton()
    {
      _projectHelper.CreateProject(CreateProjectName);
    }

    [When(@"the estimator double click on the project in the grid")]
    public void WhenTheEstimatorDoubleClickOnTheProjectInTheGrid()
    {
      _projectHelper.CreateProject(OpenProjectName);
      _projectHelper.NavigateToProjects();
      _projectsPage.OpenProject(OpenProjectName);
    }
  }
}
