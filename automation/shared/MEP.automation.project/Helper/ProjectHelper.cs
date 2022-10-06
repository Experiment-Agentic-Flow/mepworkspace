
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
    private ProjectsPage _projectsPage;
    private WebDriverManager _webDriverManager;
   

    public ProjectHelper(WebDriverManager webDriverManager, ProjectsPage projectsPage, CreateProjectPopUpPage createProjectPopUpPage,
                         EditProjectPopUpPage editProjectPopUpPage, DeleteProjectPopUpPage deleteProjectPopUpPage) : base(webDriverManager)
    {
      _createProjectPopUpPage = createProjectPopUpPage;
      _deleteProjectPopUpPage = deleteProjectPopUpPage;
      _editProjectPopUpPage = editProjectPopUpPage;
      _projectsPage = projectsPage;
      _webDriverManager = webDriverManager;
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }

    public void CreateProject(string ProjectName, string UrlName = "estimates")
    {
      _projectsPage.WaitUntilSpinnerIsNotVisible();
      _projectsPage.ClickCreateProjectButton();
      _createProjectPopUpPage.EnterProjectName(ProjectName);
      _createProjectPopUpPage.ClickCreateButton();
      WaitHelper.WaitUntilUrlContains(UrlName);
    }
    public void CancelCreateProject(string ProjectName)
    {
      _projectsPage.ClickCreateProjectButton();
      _createProjectPopUpPage.EnterProjectName(ProjectName);
      _createProjectPopUpPage.ClickCancelButton();
    }
    public void EditProject(string ProjectName,string newProjectName)
    {
      _projectsPage.ClickOnProjectName(ProjectName);      
      _projectsPage.ClickEditIcon();
      _editProjectPopUpPage.WaitUntilSaveButtonVisible();
      _editProjectPopUpPage.EditProjectName(newProjectName);
      _editProjectPopUpPage.ClickSaveButton();
      _editProjectPopUpPage.WaitUntilPopUpInvisible();      
    }
    public void CancelEditProject(string ProjectName,string newProjectName)
    {
      _projectsPage.ClickOnProjectName(ProjectName);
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

    public void DeleteProject(string ProjectName)
    {
      _projectsPage.ClickOnProjectName(ProjectName);
      _projectsPage.ClickDeleteIcon();
      _deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
      WaitHelper.WaitUntilElementStalenessOf(_projectsPage.returnElement(ProjectName));
    }
    public void CancelDeleteProject(string ProjectName)
    {
      _projectsPage.ClickOnProjectName(ProjectName);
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

