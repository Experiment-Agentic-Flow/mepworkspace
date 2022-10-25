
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

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }

    public void CreateProject(string projectName, string urlName = "estimates", ProjectFields projectFields = null)
    {      
      _projectsPage.WaitUntilSpinnerIsNotVisible();
      _projectsPage.ClickCreateProjectButton();

      _createProjectPopUpPage.EnterProjectName(projectName);
      if (_projectFields.ProjectDescription != null)  _createProjectPopUpPage.EnterProjectDescription(projectFields.ProjectDescription);
      if (_projectFields.ProjectStartDate != null) _createProjectPopUpPage.EnterStartDate(projectFields.ProjectStartDate);
      if (_projectFields.ProjectEndDate != null) _createProjectPopUpPage.EnterEndDate(projectFields.ProjectEndDate);
      if (_projectFields.ProjectAddress != null) _createProjectPopUpPage.EnterAddress(projectFields.ProjectAddress);
      if (_projectFields.ProjectInviteEmail != null) _createProjectPopUpPage.EnterInviteEmail(projectFields.ProjectInviteEmail);
      if (_projectFields.ProjectEstimator != null) _createProjectPopUpPage.EnterEstimator(projectFields.ProjectEstimator);
      if (_projectFields.ProjectManager != null) _createProjectPopUpPage.EnterManager(projectFields.ProjectManager);
      if (_projectFields.ProjectInternalId != null) _createProjectPopUpPage.EnterInternalId(projectFields.ProjectInternalId);
      if (_projectFields.ProjectAccountId != null) _createProjectPopUpPage.EnterAccountId(projectFields.ProjectAccountId);                         

    _createProjectPopUpPage.ClickCreateButton();
      WaitHelper.WaitUntilUrlContains(urlName);
    }
    public void CancelCreateProject(string projectName)
    {
      _projectsPage.ClickCreateProjectButton();
      _createProjectPopUpPage.EnterProjectName(projectName);
      _createProjectPopUpPage.ClickCancelButton();
    }
    public void EditProject(string projectName, string newProjectName)
    {
      _projectsPage.ClickOnProjectName(projectName);      
      _projectsPage.ClickEditIcon();
      _editProjectPopUpPage.WaitUntilSaveButtonVisible();
      _editProjectPopUpPage.EditProjectName(newProjectName);
      _editProjectPopUpPage.ClickSaveButton();
      _editProjectPopUpPage.WaitUntilPopUpInvisible();      
    }
    public void CancelEditProject(string projectName, string newProjectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickEditIcon();
      _editProjectPopUpPage.EditProjectName(newProjectName);
      _editProjectPopUpPage.ClickCancelButton();
    }

    public void DeleteAllProjects()
    {  
      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
      _projectsPage.WaitUntilSpinnerIsNotVisible();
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
      _projectsPage.ClickProjectsLink();
      _projectsPage.IsProjectsPageVisible();
    }
  }
}

