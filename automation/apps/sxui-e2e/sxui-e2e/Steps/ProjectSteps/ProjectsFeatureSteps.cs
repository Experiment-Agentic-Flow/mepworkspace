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
    private CreateProjectPopUpPage _createProjectPopUpPage;
    private EditProjectPopUpPage _editProjectPopUpPage;
    private ProjectDetailPage _projectDetailPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;        

    private static string _timeStamp = DateTime.UtcNow.ToString("yyyyMMddHHmmssfff");
    public string CreateProjectName = $"CreateProject_{_timeStamp}";    
    public string DeleteProjectName = $"DeleteProject_{_timeStamp}";
    public string EditProjectName = $"EditProject_{_timeStamp}";
    public string NewEditProjectName = $"NewEditProject_{_timeStamp}";
    public string UrlName = "projects";  


    public ProjectsFeatureSteps(CreateProjectPopUpPage createProjectPopUpPage, EditProjectPopUpPage editProjectPopUpPage, ProjectDetailPage projectDetailPage, ProjectFields projectFields, ProjectHelper projectHelper, ProjectsPage projectsPage)
    {
      
      _createProjectPopUpPage = createProjectPopUpPage;
      _editProjectPopUpPage = editProjectPopUpPage;
      _projectDetailPage = projectDetailPage;
      _projectFields = projectFields;
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
    }

    [When(@"the user creates a project")]
    public void WhenTheUserCreatesAProject()
    {
      ProjectFieldsData projectFieldsData = JsonConvert.DeserializeObject<List<ProjectFieldsData>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];     
      _projectFields.ProjectDescription = projectFieldsData.ProjectDescription;
      _projectFields.ProjectStartDate = projectFieldsData.ProjectStartDate;
      _projectFields.ProjectEndDate = projectFieldsData.ProjectEndDate;
      _projectFields.ProjectInviteEmail = projectFieldsData.ProjectInviteEmail;
      SetUpProject(CreateProjectName, _projectFields, UrlName);
      _projectDetailPage.ClickEditIcon();      
    }

    [Then(@"the project is created")]
    public void ThenTheProjectIsCreated()
    {      
      Assert.Equal(CreateProjectName, _editProjectPopUpPage.ReturnName());
      Assert.Equal(_projectFields.ProjectDescription, _editProjectPopUpPage.ReturnDescription());
      Assert.Equal(_projectFields.ProjectStartDate, _editProjectPopUpPage.ReturnStartDate());
      Assert.Equal(_projectFields.ProjectEndDate, _editProjectPopUpPage.ReturnEndDate());
      _editProjectPopUpPage.WaitUntilInviteEmailIsVisible();
      Assert.Equal(_projectFields.ProjectInviteEmail, _editProjectPopUpPage.ReturnInviteEmail());
      _editProjectPopUpPage.ClickCancelButton();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectHelper.DeleteAllProjects();      
    }

    [When(@"the user deletes all projects")]
    public void WhenTheUserDeletesAllProjects()
    {      
      SetUpProject(DeleteProjectName, _projectFields, UrlName);
      _projectHelper.DeleteAllProjects();
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
    }

    [Then(@"all the projects are deleted")]
    public void ThenAllTheProjectsAreDeleted()
    {       
      Messages message = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      Assert.Equal(message.NoProjectMessage, _projectsPage.ReturnNoItemsMessage());
    }

    [When(@"the user edits a project")]
    public void WhenTheUserEditsAProject()
    {      
      SetUpProject(EditProjectName, _projectFields, UrlName);          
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
      Assert.Equal(NewEditProjectName, _projectsPage.ReturnProjectName(NewEditProjectName));
      _projectHelper.DeleteAllProjects();
    }

    private void SetUpProject(string projectName, ProjectFields projectFields, string urlName)
    {
      _projectHelper.CreateProject(projectName, urlName, projectFields);
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
    }
  }
}
