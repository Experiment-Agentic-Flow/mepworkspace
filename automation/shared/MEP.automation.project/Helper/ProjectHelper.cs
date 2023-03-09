using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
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
    private Spinners _spinner;
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public ProjectHelper(CreateProjectPopUpPage createProjectPopUpPage, DeleteProjectPopUpPage deleteProjectPopUpPage, EditProjectPopUpPage editProjectPopUpPage,
      ProjectFields projectFields, ProjectsPage projectsPage, Spinners spinner, WaitHelper waitHelper, WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _createProjectPopUpPage = createProjectPopUpPage;
      _deleteProjectPopUpPage = deleteProjectPopUpPage;
      _editProjectPopUpPage = editProjectPopUpPage;
      _projectFields = projectFields;
      _projectsPage = projectsPage;
      _spinner = spinner;
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
    }

    public string GetUrl() => _webDriverManager.WebDriver.Url;

    public void CreateProject(string projectName, ProjectFields projectFields = null)
    {
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();

      _createProjectPopUpPage.EnterProjectName(projectName);
      _waitHelper.PowerNap();
      if (_projectFields.Description != null)  _createProjectPopUpPage.EnterProjectDescription(projectFields.Description);
      if (_projectFields.StartDate != null) _createProjectPopUpPage.EnterStartDate(projectFields.StartDate);
      if (_projectFields.EndDate != null) _createProjectPopUpPage.EnterEndDate(projectFields.EndDate);
      if (_projectFields.Address != null) _createProjectPopUpPage.EnterAddress(projectFields.Address);
      if (_projectFields.InviteEmail != null) _createProjectPopUpPage.EnterInviteEmail(projectFields.InviteEmail);
      if (_projectFields.Estimator != null) _createProjectPopUpPage.EnterEstimator(projectFields.Estimator);
      if (_projectFields.ProjectManager != null) _createProjectPopUpPage.EnterManager(projectFields.ProjectManager);
      if (_projectFields.InternalId != null) _createProjectPopUpPage.EnterInternalId(projectFields.InternalId);
      if (_projectFields.AccountId != null) _createProjectPopUpPage.EnterAccountId(projectFields.AccountId);

      _waitHelper.PowerNap();
      _createProjectPopUpPage.WaitUntilCancelButtonIsVisible();
      _createProjectPopUpPage.WaitUntilCreateButtonIsVisible();
      _createProjectPopUpPage.ClickCreateButton();
      _waitHelper.PowerNap();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _createProjectPopUpPage.IsCreateProjectPopUpNotDisplayed();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
    }

    public void CancelCreateProject(string projectName)
    {
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _createProjectPopUpPage.EnterProjectName(projectName);
      _createProjectPopUpPage.ClickCancelButton();
    }

    public void EditProject(string projectName, string newProjectName, ProjectFields projectFields = null)
    {
      _projectsPage.WaitUntilProjectNameVisible();
      _waitHelper.PowerNap("medium");
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickEditIcon();
      _editProjectPopUpPage.WaitUntilSaveButtonVisible();
      _editProjectPopUpPage.WaitUntilTextToBePresentInElementValue(projectName);

      if (_projectFields.InviteEmail != null)
      {
        _waitHelper.PowerNap("medium");
        _editProjectPopUpPage.WaitUntilInviteEmailIsVisible();
        _waitHelper.PowerNap("medium");
        _editProjectPopUpPage.ClickInviteEmailClear();
        _waitHelper.PowerNap("medium");
        _editProjectPopUpPage.EditInviteEmail(projectFields.InviteEmail);
      }
      _waitHelper.PowerNap("medium");
      WaitAndEditName(newProjectName);
      _waitHelper.PowerNap();

      if (_projectFields.Description != null) _editProjectPopUpPage.EditDescription(projectFields.Description);
      if (_projectFields.StartDate != null) _editProjectPopUpPage.EditStartDate(projectFields.StartDate);
      if (_projectFields.EndDate != null) _editProjectPopUpPage.EditEndDate(projectFields.EndDate);
      if (_projectFields.Address != null) _editProjectPopUpPage.EditAddress(projectFields.Address);      
      if (_projectFields.Estimator != null) _editProjectPopUpPage.EditEstimator(projectFields.Estimator);
      if (_projectFields.ProjectManager != null) _editProjectPopUpPage.EditProjectManager(projectFields.ProjectManager);
      if (_projectFields.InternalId != null) _editProjectPopUpPage.EditInternalProjectId(projectFields.InternalId);
      if (_projectFields.AccountId != null) _editProjectPopUpPage.EditAccountId(projectFields.AccountId);
     
      _editProjectPopUpPage.ClickSaveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _editProjectPopUpPage.WaitUntilPopUpInvisible();
      _waitHelper.PowerNap("medium");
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
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.WaitUntilCreateButtonVisible();

      var count = _projectsPage.ReturnNumberOfProjects();

      for (int i = 0; i < count; i++)
      {
        _projectsPage.WaitUntilCreateButtonVisible();
        _projectsPage.WaitUntilProjectNameVisible();
        _projectsPage.ClickFirstProjectNameDisplayed();
        _projectsPage.ClickDeleteIcon();
        _deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
        _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
        _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      }
    }

    public void DeleteProject(string projectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickDeleteIcon();
      _deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
      _waitHelper.WaitUntilElementStalenessOf(_projectsPage.returnElement(projectName));
    }

    public void CancelDeleteProject(string projectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickDeleteIcon();
      _deleteProjectPopUpPage.ClickCancelButtonInPrompt();
    }

    public void NavigateToProjects()
    {      
      _waitHelper.PowerNap("medium");
      _projectsPage.ClickProjectsLink();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.IsProjectsPageVisible();
    }

    private void WaitAndEditName(string newProjectName)
    {
      _editProjectPopUpPage.WaitUntilNameExists();
      _waitHelper.PowerNap("medium");
      _editProjectPopUpPage.EditProjectName(newProjectName);
    }
  }
}

