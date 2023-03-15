using MEP.automation.core.Pages;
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
    private EditProjectPopUpPage _editProjectPopUpPage;
    private ProjectDetailPage _projectDetailPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;

    private static string _timeStamp = DateTime.UtcNow.ToString("yyyyMMddHHmmssfff");
    public string CreateProjectName = $"CreateProject_{_timeStamp}";
    public string DeleteProjectName = $"DeleteProject_{_timeStamp}";
    public string EditProjectName = $"EditProject_{_timeStamp}";
    public string NewEditProjectName = $"NewEditProject_{_timeStamp}";

    public ProjectsFeatureSteps(EditProjectPopUpPage editProjectPopUpPage, ProjectDetailPage projectDetailPage, ProjectFields projectFields,
      ProjectHelper projectHelper, ProjectsPage projectsPage, Spinners spinner)
    {     
      _editProjectPopUpPage = editProjectPopUpPage;
      _projectDetailPage = projectDetailPage;
      _projectFields = projectFields;
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
      _spinner = spinner;
      InitializeProjectClass(0);
    }

    [When(@"the user creates a project")]
    public void WhenTheUserCreatesAProject()
    {
      SetUpProject(CreateProjectName, _projectFields);
      _projectDetailPage.ClickEditIcon();
      _editProjectPopUpPage.WaitUntilInviteEmailIsVisible();
    }    

    [Then(@"the project is created")]
    public void ThenTheProjectIsCreated()
    {
      AssertProject(CreateProjectName);
      _editProjectPopUpPage.ClickCancelButton();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the user deletes all projects")]
    public void WhenTheUserDeletesAllProjects()
    {
      SetUpProject(DeleteProjectName, _projectFields);
      _projectHelper.DeleteAllProjects();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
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
      SetUpProject(EditProjectName, _projectFields);
      InitializeProjectClass(1);
      _projectHelper.NavigateToProjects();
      _projectHelper.EditProject(EditProjectName, NewEditProjectName, _projectFields);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _projectsPage.ClickOnProjectName(NewEditProjectName);
      _projectsPage.ClickEditIcon();
      _editProjectPopUpPage.WaitUntilInviteEmailIsVisible();
    }

    [Then(@"the project is edited")]
    public void ThenTheProjectIsEdited()
    {
      AssertProject(NewEditProjectName);
      _editProjectPopUpPage.ClickCancelButton();      
      _projectHelper.DeleteAllProjects();
    }

    private void AssertProject(string projectName)
    {
      var attributeValue = "value";
      Assert.Equal(projectName, _editProjectPopUpPage.ReturnName(attributeValue));
      Assert.Equal(_projectFields.Description, _editProjectPopUpPage.ReturnDescription(attributeValue));
      Assert.Equal(_projectFields.StartDate, _editProjectPopUpPage.ReturnStartDate(attributeValue));
      Assert.Equal(_projectFields.EndDate, _editProjectPopUpPage.ReturnEndDate(attributeValue));
      Assert.Equal(_projectFields.Address, _editProjectPopUpPage.ReturnAddress(attributeValue));
      Assert.Equal(_projectFields.Estimator, _editProjectPopUpPage.ReturnEstimator(attributeValue));
      Assert.Equal(_projectFields.ProjectManager, _editProjectPopUpPage.ReturnProjectManager(attributeValue));
      Assert.Equal(_projectFields.InternalId, _editProjectPopUpPage.ReturnInternalProjectId(attributeValue));
      Assert.Equal(_projectFields.AccountId, _editProjectPopUpPage.ReturnAccountId(attributeValue));
      Assert.Equal(_projectFields.InviteEmail, _editProjectPopUpPage.ReturnInviteEmail());        
    }
   
    private void InitializeProjectClass(int index)
    {
      ProjectFieldsData projectFieldsData = JsonConvert.DeserializeObject<List<ProjectFieldsData>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[index];
      _projectFields.Name = projectFieldsData.Name;
      _projectFields.Description = projectFieldsData.Description;
      _projectFields.StartDate = projectFieldsData.StartDate;
      _projectFields.EndDate = projectFieldsData.EndDate;
      _projectFields.InviteEmail = projectFieldsData.InviteEmail;
      _projectFields.Address = projectFieldsData.Address;
      _projectFields.Estimator = projectFieldsData.Estimator;
      _projectFields.ProjectManager = projectFieldsData.ProjectManager;
      _projectFields.InternalId = projectFieldsData.InternalId;
      _projectFields.AccountId = projectFieldsData.AccountId;
    }
   
    private void SetUpProject(string projectName, ProjectFields projectFields)
    {
      _projectHelper.CreateProject(projectName, projectFields);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
    }
  }
}

