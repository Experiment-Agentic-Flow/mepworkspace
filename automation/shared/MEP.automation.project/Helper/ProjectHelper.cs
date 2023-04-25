using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;


namespace MEP.automation.project.Helper
{
  public class ProjectHelper : BasePageModel
  {
    private DeleteProjectPopUpPage _deleteProjectPopUpPage;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public ProjectHelper(DeleteProjectPopUpPage deleteProjectPopUpPage, ProjectsPage projectsPage, Spinners spinner, WaitHelper waitHelper, WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _deleteProjectPopUpPage = deleteProjectPopUpPage;
      _projectsPage = projectsPage;
      _spinner = spinner;
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
    }

    public string GetUrl() => _webDriverManager.WebDriver.Url;

    public void CreateProject(string projectName, ProjectFields projectFields = null)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();

      _projectsPage.EnterProjectName(projectName);
      _waitHelper.PowerNap();
      if (projectFields?.Description != null) _projectsPage.EnterProjectDescription(projectFields.Description);
      if (projectFields?.StartDate != null) _projectsPage.EnterStartDate(projectFields.StartDate);
      if (projectFields?.EndDate != null) _projectsPage.EnterEndDate(projectFields.EndDate);
      if (projectFields?.Address != null) _projectsPage.EnterAddress(projectFields.Address);
      if (projectFields?.InviteEmail != null) _projectsPage.EnterInviteEmail(projectFields.InviteEmail);
      if (projectFields?.Estimator != null) _projectsPage.EnterEstimator(projectFields.Estimator);
      if (projectFields?.ProjectManager != null) _projectsPage.EnterManager(projectFields.ProjectManager);
      if (projectFields?.InternalId != null) _projectsPage.EnterInternalId(projectFields.InternalId);
      if (projectFields?.AccountId != null) _projectsPage.EnterAccountId(projectFields.AccountId);
      if (projectFields?.ERPJobCode != null) _projectsPage.EnterERPJobCode(projectFields.ERPJobCode);

      _waitHelper.PowerNap();
      _projectsPage.WaitUntilCancelButtonIsVisible();
      _projectsPage.WaitUntilPopUpCreateButtonVisible();
      _projectsPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap();
      _projectsPage.IsCreateProjectPopUpNotDisplayed();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void CancelCreateProject(string projectName)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _projectsPage.EnterProjectName(projectName);
      _projectsPage.ClickCancelButton();
    }

    public void EditProject(string projectName, string newProjectName, ProjectFields projectFields = null)
    {
      _projectsPage.WaitUntilProjectNameVisible();
      _waitHelper.PowerNap("medium");
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickEditIcon();
      _projectsPage.WaitUntilSaveButtonVisible();
      _projectsPage.WaitUntilTextToBePresentInElementValue(projectName);

      if (projectFields?.InviteEmail != null)
      {
        _waitHelper.PowerNap("medium");
        _projectsPage.WaitUntilInviteEmailIsVisible();
        _waitHelper.PowerNap("medium");
        _projectsPage.ClickInviteEmailClear();
        _waitHelper.PowerNap("medium");
        _projectsPage.EditInviteEmail(projectFields.InviteEmail);
      }
      _waitHelper.PowerNap("medium");
      WaitAndEditName(newProjectName);
      _waitHelper.PowerNap();

      if (projectFields?.Description != null) _projectsPage.EditDescription(projectFields.Description);
      if (projectFields?.StartDate != null) _projectsPage.EditStartDate(projectFields.StartDate);
      if (projectFields?.EndDate != null) _projectsPage.EditEndDate(projectFields.EndDate);
      if (projectFields?.Address != null) _projectsPage.EditAddress(projectFields.Address);      
      if (projectFields?.Estimator != null) _projectsPage.EditEstimator(projectFields.Estimator);
      if (projectFields?.ProjectManager != null) _projectsPage.EditProjectManager(projectFields.ProjectManager);
      if (projectFields?.InternalId != null) _projectsPage.EditInternalProjectId(projectFields.InternalId);
      if (projectFields?.AccountId != null) _projectsPage.EditAccountId(projectFields.AccountId);
      if (projectFields?.ERPJobCode != null) _projectsPage.EnterERPJobCode(projectFields.ERPJobCode);

      _projectsPage.ClickSaveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _projectsPage.WaitUntilPopUpInvisible();
      _waitHelper.PowerNap("medium");
    }

    public void CancelEditProject(string projectName, string newProjectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickEditIcon();
      WaitAndEditName(newProjectName);
      _projectsPage.ClickCancelButton();
    }
       
    public void DeleteAllProjects()
    {  
      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.WaitUntilCreateButtonVisible();

      var count = _projectsPage.ReturnNumberOfProjects();

      for (int i = 0; i < count; i++)
      {
        _projectsPage.WaitUntilCreateButtonVisible();
        _projectsPage.WaitUntilProjectNameVisible();
        _projectsPage.ClickFirstProjectNameDisplayed();
        _projectsPage.ClickDeleteIcon();
        _deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
        _spinner.WaitForBigBlueSpinnerToBeInvisible();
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
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.IsProjectsPageVisible();
    }

    private void WaitAndEditName(string newProjectName)
    {
      _projectsPage.WaitUntilNameExists();
      _waitHelper.PowerNap("medium");
      _projectsPage.EditProjectName(newProjectName);
    }
  }
}

