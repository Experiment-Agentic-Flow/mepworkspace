using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps.ProjectSteps
{
  [Binding]
  public sealed class ProjectsFeatureSteps
  {    
    private ProjectDetailPage _projectDetailPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    
    public string CreateProjectName = "CreateProject";
    public string DeleteProjectName = "DeleteProject";
    public string EditProjectName = "EditProject";
    public string NewEditProjectName = "NewEditProject";

    public ProjectsFeatureSteps(ProjectDetailPage projectDetailPage, ProjectHelper projectHelper, ProjectsPage projectsPage, Spinners spinner)
    {      
      _projectDetailPage = projectDetailPage;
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
      _projectsPage.WaitUntilInviteEmailIsVisible();
    }    

    [Then(@"the project is created")]
    public void ThenTheProjectIsCreated()
    {
      AssertProject(CreateProjectName);
      _projectsPage.ClickCancelButton();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the user deletes all projects")]
    public void WhenTheUserDeletesAllProjects()
    {
      SetUpProject(DeleteProjectName, _projectFields);
      _projectHelper.DeleteAllProjects();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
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
      _projectsPage.WaitUntilInviteEmailIsVisible();
    }

    [Then(@"the project is edited")]
    public void ThenTheProjectIsEdited()
    {
      AssertProject(NewEditProjectName);
      _projectsPage.ClickCancelButton();      
      _projectHelper.DeleteAllProjects();
    }

    private void AssertProject(string projectName)
    {
      var attributeValue = "value";
      Assert.Equal(projectName, _projectsPage.ReturnName(attributeValue));
      Assert.Equal(_projectFields.Description, _projectsPage.ReturnDescription(attributeValue));
      Assert.Equal(_projectFields.StartDate, _projectsPage.ReturnStartDate(attributeValue));
      Assert.Equal(_projectFields.EndDate, _projectsPage.ReturnEndDate(attributeValue));
      Assert.Equal(_projectFields.Address, _projectsPage.ReturnAddress(attributeValue));
      Assert.Equal(_projectFields.Estimator, _projectsPage.ReturnEstimator(attributeValue));
      Assert.Equal(_projectFields.ProjectManager, _projectsPage.ReturnProjectManager(attributeValue));
      Assert.Equal(_projectFields.InternalId, _projectsPage.ReturnInternalProjectId(attributeValue));
      Assert.Equal(_projectFields.AccountId, _projectsPage.ReturnAccountId(attributeValue));
      Assert.Equal(_projectFields.InviteEmail, _projectsPage.ReturnInviteEmail());        
    }
   
    private void InitializeProjectClass(int index)
    {
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[index];      
    }
   
    private void SetUpProject(string projectName, ProjectFields projectFields)
    {
      _projectHelper.CreateProject(projectName, projectFields);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
    }
  }
}

