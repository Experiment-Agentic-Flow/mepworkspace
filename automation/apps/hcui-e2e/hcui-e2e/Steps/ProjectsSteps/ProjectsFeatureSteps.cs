using hcui_e2e.Pages.Estimates;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ProjectsSteps
{
  [Binding]
  public class ProjectsFeatureSteps
  {
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private EstimatesPage _estimatesPage;
    private Spinners _spinner;

    public string CreateProjectName = "CreateProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string CancelCreateProjectName = "CancelCreateProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string OpenProjectName = "OpenProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string EditProjectName1 = "EditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string EditProjectName2 = "NewEditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string CancelEditProjectName1 = "CancelEditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string CancelEditProjectName2 = "NewCancelEditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string DeleteProjectName = "DeleteProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string CancelDeleteProjectName = "CancelDeleteProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    int NoOfProjectsBeforeDeletion,NoOfProjectsAfterDeletion;

    public ProjectsFeatureSteps(ProjectHelper projectHelper, ProjectsPage projectsPage, EstimatesPage estimatesPage, Spinners spinner)
    {
      _projectHelper = projectHelper;
      _estimatesPage = estimatesPage;
      _projectsPage = projectsPage;
      _spinner = spinner;
    }

    [When(@"the estimator clicks on Create Project button and enters Project Name and clicks on Create button")]
    public void WhenTheEstimatorClicksOnCreateProjectButtonAndEntersProjectNameAndClicksOnCreateButton()
    {
      _projectHelper.CreateProject(CreateProjectName);
    }

    [Then(@"Project is created and displayed in project overview page grid")]
    public void ThenProjectIsCreatedAndDisplayedInProjectOverviewPageGrid()
    {
      _estimatesPage.IsEstimatesPageVisible();
      _projectHelper.NavigateToProjects();
      bool value = _projectsPage.IsProjectDisplayedInGrid(CreateProjectName);
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator clicks on Create Project button and enters Project Name and clicks on Cancel button")]
    public void WhenTheEstimatorClicksOnCreateProjectButtonAndEntersProjectNameAndClicksOnCancelButton()
    {
      _projectHelper.CancelCreateProject(CancelCreateProjectName);
    }

    [Then(@"Project is not created")]
    public void ThenProjectIsNotCreated()
    {
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.IsProjectsPageVisible();
      bool value = _projectsPage.IsCreateProjectButtonDisplayed;
      Assert.True(value);
    }

    [When(@"the estimator double click on the project in the grid")]
    public void WhenTheEstimatorDoubleClickOnTheProjectInTheGrid()
    {
      _projectHelper.CreateProject(OpenProjectName);
      _estimatesPage.IsEstimatesPageVisible();
      _projectHelper.NavigateToProjects();
      _projectsPage.OpenProject(OpenProjectName);
    }

    [Then(@"Project is opened and estimate overview page is displayed for the project")]
    public void ThenProjectIsOpenedAndEstimateOverviewPageIsDisplayedForTheProject()
    {
      _estimatesPage.IsEstimatesPageVisible();
      bool value = _estimatesPage.IsCreateEstimateButtonDisplayed();
      Assert.True(value);
      _projectHelper.NavigateToProjects();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator click on the project and click on edit icon and update data in the fields and click on save button")]
    public void WhenTheEstimatorClickOnTheProjectAndClickOnEditIconAndUpdateDataInTheFieldsAndClickOnSaveButton()
    {
      _projectHelper.CreateProject(EditProjectName1);
      _estimatesPage.IsEstimatesPageVisible();
      _projectHelper.NavigateToProjects();
      _projectHelper.EditProject(EditProjectName1, EditProjectName2);
    }

    [Then(@"Updated project details are displayed in project overview page grid")]
    public void ThenUpdatedProjectDetailsAreDisplayedInProjectOverviewPageGrid()
    {
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.IsProjectsPageVisible();
      bool value = _projectsPage.IsProjectDisplayedInGrid(EditProjectName2);
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator click on the project and click on edit icon and update data in the fields and click on cancel button")]
    public void WhenTheEstimatorClickOnTheProjectAndClickOnEditIconAndUpdateDataInTheFieldsAndClickOnCancelButton()
    {
      _projectHelper.CreateProject(CancelEditProjectName1);
      _estimatesPage.IsEstimatesPageVisible();
      _projectHelper.NavigateToProjects();
      _projectHelper.CancelEditProject(CancelEditProjectName1, CancelEditProjectName2);
    }

    [Then(@"Updated project details are not displayed in project overview page grid")]
    public void ThenUpdatedProjectDetailsAreNotDisplayedInProjectOverviewPageGrid()
    {
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.IsProjectsPageVisible();
      bool value = _projectsPage.IsProjectDisplayedInGrid(CancelEditProjectName1);
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator click on the project and click on delete icon and click Yes,Delete button in the prompt")]
    public void WhenTheEstimatorClickOnTheProjectAndClickOnDeleteIconAndClickYesDeleteButtonInThePrompt()
    {
      _projectHelper.CreateProject(DeleteProjectName);
      _estimatesPage.IsEstimatesPageVisible();
      _projectHelper.NavigateToProjects();
      NoOfProjectsBeforeDeletion = _projectsPage.ReturnNumberOfProjects();
      _projectHelper.DeleteProject(DeleteProjectName);
    }

    [Then(@"Project is deleted and project details are not displayed in project overview page grid")]
    public void ThenProjectIsDeletedAndProjectDetailsAreNotDisplayedInProjectOverviewPageGrid()
    {
      NoOfProjectsAfterDeletion = _projectsPage.ReturnNumberOfProjects();
      Assert.Equal(NoOfProjectsAfterDeletion, NoOfProjectsBeforeDeletion - 1);
    }

    [When(@"the estimator click on the project and click on delete icon and click Cancel button in the prompt")]
    public void WhenTheEstimatorClickOnTheProjectAndClickOnDeleteIconAndClickCancelButtonInThePrompt()
    {
      _projectHelper.CreateProject(CancelDeleteProjectName);
      _estimatesPage.IsEstimatesPageVisible();
      _projectHelper.NavigateToProjects();
      _projectHelper.CancelDeleteProject(CancelDeleteProjectName);
    }

    [Then(@"Project is not deleted and project details are displayed in project overview page grid")]
    public void ThenProjectIsNotDeletedAndProjectDetailsAreDisplayedInProjectOverviewPageGrid()
    {
      bool value = _projectsPage.IsProjectDisplayedInGrid(CancelDeleteProjectName);
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

  }
}
