
using System.Threading;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.project.Pages;

namespace MEP.automation.project.Helper
{
  public class ProjectHelper : BasePageModel
  {
    private CreateProjectPopUpPage _createProjectPopUpPage;
    private DeleteProjectPopUpPage _deleteProjectPopUpPage;
    private EditProjectPopUpPage _editProjectPopUpPage;
    private ProjectFields _projectFields;
    private ProjectsPage _projectsPage;
    private WebDriverManager _webDriverManager;

    public ProjectHelper(WebDriverManager webDriverManager, ProjectsPage projectsPage, CreateProjectPopUpPage createProjectPopUpPage,
                         EditProjectPopUpPage editProjectPopUpPage, DeleteProjectPopUpPage deleteProjectPopUpPage, ProjectFields projectFields) : base(webDriverManager)
    {
      _createProjectPopUpPage = createProjectPopUpPage;
      _deleteProjectPopUpPage = deleteProjectPopUpPage;
      _editProjectPopUpPage = editProjectPopUpPage;
      _projectFields = projectFields;
      _projectsPage = projectsPage;
      _webDriverManager = webDriverManager;
    }

    public string GetUrl() => _webDriverManager.WebDriver.Url;

    public void CreateProject(string projectName, string urlName = "estimates", ProjectFields projectFields = null)
    {      
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.ClickCreateProjectButton();

      _createProjectPopUpPage.EnterProjectName(projectName);
      if (_projectFields.Description != null)  _createProjectPopUpPage.EnterProjectDescription(projectFields.Description);
      if (_projectFields.StartDate != null) _createProjectPopUpPage.EnterStartDate(projectFields.StartDate);
      if (_projectFields.EndDate != null) _createProjectPopUpPage.EnterEndDate(projectFields.EndDate);
      if (_projectFields.Address != null) _createProjectPopUpPage.EnterAddress(projectFields.Address);
      if (_projectFields.InviteEmail != null) _createProjectPopUpPage.EnterInviteEmail(projectFields.InviteEmail);
      if (_projectFields.Estimator != null) _createProjectPopUpPage.EnterEstimator(projectFields.Estimator);
      if (_projectFields.ProjectManager != null) _createProjectPopUpPage.EnterManager(projectFields.ProjectManager);
      if (_projectFields.InternalId != null) _createProjectPopUpPage.EnterInternalId(projectFields.InternalId);
      if (_projectFields.AccountId != null) _createProjectPopUpPage.EnterAccountId(projectFields.AccountId);

      // Please do not remove this Thread.Sleep, it is necessary and approved to leave
      Thread.Sleep(100);

      _createProjectPopUpPage.ClickCreateButton();
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      _createProjectPopUpPage.IsCreateProjectPopUpNotDisplayed();      
      _projectsPage.WaitUntilBigBlueSpinnerIsNotVisible();
      WaitHelper.WaitUntilUrlContains(urlName);
    }
    public void CancelCreateProject(string projectName)
    {
      _projectsPage.ClickCreateProjectButton();
      _createProjectPopUpPage.EnterProjectName(projectName);
      _createProjectPopUpPage.ClickCancelButton();
    }
    public void EditProject(string projectName, string newProjectName, ProjectFields projectFields = null)
    {
      _projectsPage.WaitUntilProjectNameVisible();
      // Please do not remove this Thread.Sleep, it is necessary and approved to leave
      Thread.Sleep(200);
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickEditIcon();
      _editProjectPopUpPage.WaitUntilSaveButtonVisible();
      _editProjectPopUpPage.WaitUntilTextToBePresentInElementValue(projectName);

      if (_projectFields.InviteEmail != null)
      {
        // Please do not remove this Thread.Sleep, it is necessary and approved to leave
        Thread.Sleep(200);
        _editProjectPopUpPage.WaitUntilInviteEmailIsVisible();
        // Please do not remove this Thread.Sleep, it is necessary and approved to leave
        Thread.Sleep(200);
        _editProjectPopUpPage.ClickInviteEmailClear();
        // Please do not remove this Thread.Sleep, it is necessary and approved to leave
        Thread.Sleep(200);
        _editProjectPopUpPage.EditInviteEmail(projectFields.InviteEmail);
      }     
      WaitAndEditName(newProjectName);
      if (_projectFields.Description != null) _editProjectPopUpPage.EditDescription(projectFields.Description);
      if (_projectFields.StartDate != null) _editProjectPopUpPage.EditStartDate(projectFields.StartDate);
      if (_projectFields.EndDate != null) _editProjectPopUpPage.EditEndDate(projectFields.EndDate);
      if (_projectFields.Address != null) _editProjectPopUpPage.EditAddress(projectFields.Address);      
      if (_projectFields.Estimator != null) _editProjectPopUpPage.EditEstimator(projectFields.Estimator);
      if (_projectFields.ProjectManager != null) _editProjectPopUpPage.EditProjectManager(projectFields.ProjectManager);
      if (_projectFields.InternalId != null) _editProjectPopUpPage.EditInternalProjectId(projectFields.InternalId);
      if (_projectFields.AccountId != null) _editProjectPopUpPage.EditAccountId(projectFields.AccountId);
     
      _editProjectPopUpPage.ClickSaveButton();
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      _editProjectPopUpPage.WaitUntilPopUpInvisible();

    }
    public void CancelEditProject(string projectName, string newProjectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickEditIcon();
      WaitAndEditName(newProjectName);     
      _editProjectPopUpPage.ClickCancelButton();
    }
       
    public void DeleteAllProjects()
    {  
      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.WaitUntilCreateButtonVisible();
      _projectsPage.WaitUntilProjectNameVisible();

      var count = _projectsPage.ReturnNumberOfProjects();

      for (int i = 0; i < count; i++)
      {
        _projectsPage.WaitUntilCreateButtonVisible();
        _projectsPage.WaitUntilProjectNameVisible();
        _projectsPage.ClickFirstProjectNameDisplayed();
        _projectsPage.ClickDeleteIcon();
        _deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
        _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
        _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      }
    }

    public void DeleteProject(string projectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickDeleteIcon();
      _deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
      WaitHelper.WaitUntilElementStalenessOf(_projectsPage.returnElement(projectName));
    }
    public void CancelDeleteProject(string projectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickDeleteIcon();
      _deleteProjectPopUpPage.ClickCancelButtonInPrompt();
    }

    public void NavigateToProjects()
    {
      // Please do not remove this Thread.Sleep, it is necessary and approved to leave
      Thread.Sleep(200);
      _projectsPage.ClickProjectsLink();
      _projectsPage.IsProjectsPageVisible();
    }

    private void WaitAndEditName(string newProjectName)
    {
      _editProjectPopUpPage.WaitUntilNameExists();
      _editProjectPopUpPage.EditProjectName(newProjectName);
    }
  }
}

