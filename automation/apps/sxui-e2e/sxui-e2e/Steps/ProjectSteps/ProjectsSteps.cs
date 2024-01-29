using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps.ProjectSteps
{
  [Binding]
  public sealed class ProjectsSteps
  {
    private static List<ProjectFields> _projectFieldsDataAll;
    private Messages _message;
    private ProjectDetailPage _projectDetailPage;
    private ProjectFields _projectFields;
    private ProjectFields _projectFieldsEdited;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;

    public ProjectsSteps(ProjectDetailPage projectDetailPage, ProjectHelper projectHelper,
                                ProjectsPage projectsPage, ScenarioContext scenarioContext, Spinners spinner)
    {
      _projectDetailPage = projectDetailPage;
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
      _spinner = spinner;
      _scenarioContext = scenarioContext;
      _message = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      _projectFieldsDataAll = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"));
      _projectFields = _projectFieldsDataAll[0];
      _projectFieldsEdited = _projectFieldsDataAll[1];
    }

    [Then(@"all the projects are deleted")]
    public void ThenAllTheProjectsAreDeleted()
    {
      Assert.Equal(_message.NoProjectMessage, _projectsPage.ReturnNoItemsMessage());
    }

    [Then(@"the project is created")]
    public void ThenTheProjectIsCreated()
    {
      AssertProject(_scenarioContext.ScenarioInfo.Title + " Project", _projectFields);
      _projectsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the project is edited")]
    public void ThenTheProjectIsEdited()
    {
      AssertProject(_scenarioContext.ScenarioInfo.Title + " Project Edited", _projectFieldsEdited);
      _projectsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Project List page is valid")]
    public void ThenTheProjectListPageIsValid()
    {
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _projectsPage.ReturnGridName());
      Assert.Equal(_projectFields.StartDate, _projectsPage.ReturnStartDateProjectGrid());
      Assert.Equal(_projectFields.EndDate, _projectsPage.ReturnEndDateProjectGrid());
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the user creates a project")]
    public void WhenTheUserCreatesAProject()
    {
      SetUpProject(_scenarioContext.ScenarioInfo.Title + " Project", _projectFields);
      _projectDetailPage.ClickEditIcon();
      _projectsPage.WaitUntilInviteEmailIsVisible();
    }

    [When(@"the user creates a new project")]
    public void WhenTheUserCreatesANewProject()
    {
      SetUpProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _projectDetailPage.WaitUntilProjectDetailsPanelIsVisible();
      _projectsPage.ClickProjectsLink();
      _projectsPage.WaitUntilCreateButtonVisible();
    }

    [When(@"the user deletes all projects")]
    public void WhenTheUserDeletesAllProjects()
    {
      SetUpProject(_scenarioContext.ScenarioInfo.Title + " Project", _projectFields);
      _projectHelper.DeleteAllProjects();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    [When(@"the user edits a project")]
    public void WhenTheUserEditsAProject()
    {
      SetUpProject(_scenarioContext.ScenarioInfo.Title + " Project", _projectFields);
      _projectHelper.NavigateToProjects();
      _projectHelper.EditProject(_scenarioContext.ScenarioInfo.Title + " Project", _scenarioContext.ScenarioInfo.Title + " Project Edited", _projectFieldsEdited);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _projectsPage.ClickOnProjectName(_scenarioContext.ScenarioInfo.Title + " Project Edited");
      _projectsPage.ClickEditIcon();
      _projectsPage.WaitUntilInviteEmailIsVisible();
    }

    private void AssertProject(string projectName, ProjectFields projectFields)
    {
      var attributeValue = "value";
      Assert.Equal(projectName, _projectsPage.ReturnName(attributeValue));
      Assert.Equal(projectFields.Description, _projectsPage.ReturnDescription(attributeValue));
      Assert.Equal(projectFields.StartDate, _projectsPage.ReturnStartDate(attributeValue));
      Assert.Equal(projectFields.EndDate, _projectsPage.ReturnEndDate(attributeValue));
      Assert.Equal(projectFields.Estimator, _projectsPage.ReturnEstimator(attributeValue));
      Assert.Equal(projectFields.ProjectManager, _projectsPage.ReturnProjectManager(attributeValue));
      Assert.Equal(projectFields.InternalId, _projectsPage.ReturnInternalProjectId(attributeValue));
      Assert.Equal(projectFields.AccountId, _projectsPage.ReturnAccountId(attributeValue));
      Assert.Equal(projectFields.InviteEmail, _projectsPage.ReturnInviteEmail());
      Assert.Equal(projectFields.ERPJobCode, _projectsPage.ReturnERPJobCode(attributeValue));
      _projectsPage.ClickProjectAddressTabForEdit();
      Assert.Equal(projectFields.Address1, _projectsPage.ReturnAddress1(attributeValue));
      Assert.Equal(projectFields.Address2, _projectsPage.ReturnAddress2(attributeValue));
      Assert.Equal(projectFields.Country, _projectsPage.ReturnCountry(attributeValue));
      Assert.Equal(projectFields.City, _projectsPage.ReturnCity(attributeValue));
      Assert.Equal(projectFields.State, _projectsPage.ReturnStateProvince(attributeValue));
      Assert.Equal(projectFields.PostalCode, _projectsPage.ReturnPostalCode(attributeValue));
    }

    private void SetUpProject(string projectName, ProjectFields projectFields)
    {
      _projectHelper.CreateProject(projectName, projectFields);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
