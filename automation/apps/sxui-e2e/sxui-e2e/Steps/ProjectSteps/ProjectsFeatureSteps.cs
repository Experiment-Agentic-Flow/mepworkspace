using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps.ProjectSteps
{
  [Binding]
  public sealed class ProjectsFeatureSteps
  {
    private ProjectDetailPage _projectDetailPage;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;

   
    public string CreateProjectName = "CreateProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");   
    public string DeleteProjectName = "DeleteProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string EditProjectName = "EditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string NewEditProjectName = "NewEditProject" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");    


    public ProjectsFeatureSteps(ProjectHelper projectHelper, ProjectsPage projectsPage, ProjectDetailPage projectDetailPage)
    {
      _projectDetailPage = projectDetailPage;
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
    }

    [When(@"the user creates a project")]
    public void WhenTheUserCreatesAProject()
    {
      _projectHelper.CreateProject(CreateProjectName, "projects");
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectsPage.ClickProjectsLink();
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.WaitUntilCreateButtonVisible();
    }

    [Then(@"the project is created")]
    public void ThenTheProjectIsCreated()
    {     
      bool value = _projectsPage.IsProjectDisplayedInGrid(CreateProjectName);
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the user deletes all projects")]
    public void WhenTheUserDeletesAllProjects()
    {
      _projectHelper.CreateProject(DeleteProjectName, "projects");
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectHelper.DeleteAllProjects();
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
    }

    [Then(@"all the projects are deleted")]
    public void ThenAllTheProjectsAreDeleted()
    {
      string value = _projectsPage.ReturnNoItemsMessage();      
      Messages message = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      Assert.Equal(message.NoProjectMessage, value);
    }

    [When(@"the user edits a project")]
    public void WhenTheUserEditsAProject()
    {
      _projectHelper.CreateProject(EditProjectName, "projects");
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectsPage.ClickProjectsLink();     
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.WaitUntilCreateButtonVisible();
      _projectsPage.WaitUntilProjectNameVisible();
      _projectHelper.EditProject(EditProjectName, NewEditProjectName);
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
    }

    [Then(@"the project is edited")]
    public void ThenTheProjectIsEdited()
    {
      string value = _projectsPage.ReturnProjectName(NewEditProjectName);
      Assert.Equal(NewEditProjectName, value);
      _projectHelper.DeleteAllProjects();
    }
  }
}
