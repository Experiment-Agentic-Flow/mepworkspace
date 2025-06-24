using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using System;

namespace MEP.automation.project.Helper
{
  public class ProjectHelper : BasePageModel
  {
    private DeleteProjectPopUpPage _deleteProjectPopUpPage;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public ProjectHelper(DeleteProjectPopUpPage deleteProjectPopUpPage, ProjectsPage projectsPage, Spinners spinner, WaitHelper waitHelper, WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _deleteProjectPopUpPage = deleteProjectPopUpPage;
      _projectsPage = projectsPage;
      _spinner = spinner;
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
    }

    public void CancelCreateProject(string projectName, bool navigate = false)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      if (navigate) NavigateToProjects();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _projectsPage.EnterProjectName(projectName);
      _projectsPage.ClickCancelButton();
    }

    public void CancelDeleteProject(string projectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickDeleteButton();
      _deleteProjectPopUpPage.ClickCancelButtonInPrompt();
    }

    public void CancelEditProject(string projectName, string newProjectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickEditButton();
      WaitAndEditName(newProjectName);
      _projectsPage.ClickCancelButton();
    }

    public void CreateProject(string projectName, ProjectFields projectFields = null, bool navigate = false)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      if (navigate) NavigateToProjects();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _projectsPage.EnterProjectName(projectName);
      _waitHelper.PowerNap();
      EnterProjectFields(projectFields);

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

    public void DeleteAllProjects()
    {
      _projectsPage.ClickProjectsLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.WaitUntilCreateButtonVisible();

      var count = _projectsPage.ReturnNumberOfProjects();

      for (int i = 0; i < count; i++)
      {
        if (_projectsPage.ReturnGridName() != "DoNotDeleteThisProject")
        {
          _projectsPage.WaitUntilCreateButtonVisible();
          _projectsPage.WaitUntilProjectNameVisible();
          _projectsPage.ClickProjectNameInGrid();
          _projectsPage.ClickDeleteButton();
          _deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
        }
      }
    }

    public void DeleteProject(string projectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickDeleteButton();
      _deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
      _waitHelper.WaitUntilElementStalenessOf(_projectsPage.ReturnElement(projectName));
    }

    public void EditProject(string projectName, string newProjectName, ProjectFields projectFields = null)
    {
      _projectsPage.WaitUntilProjectNameVisible();
      _waitHelper.PowerNap("medium");
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickEditButton();
      _projectsPage.WaitUntilSaveButtonVisible();
      _projectsPage.WaitUntilTextToBePresentInElementValue(projectName);
      _waitHelper.PowerNap("large");
      WaitAndEditName(newProjectName);
      //_waitHelper.PowerNap();

      EnterProjectFields(projectFields, true);

      _projectsPage.ClickSaveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _projectsPage.WaitUntilPopUpInvisible();
      _waitHelper.PowerNap("large");
    }

    public void EnterAddress(ProjectFields projectFields, bool edit = false)
    {
      _projectsPage.ClickProjectAddressTab();
      _projectsPage.EnterCountry(projectFields.Country, edit);
      _projectsPage.EnterAddress1(projectFields.Address1, edit);
      _projectsPage.EnterAddress2(projectFields.Address2, edit);
      _projectsPage.EnterCity(projectFields.City, edit);
      _projectsPage.EnterState(projectFields.State, edit);
      _projectsPage.EnterPostalCode(projectFields.PostalCode, edit);
    }

    public void EnterProjectFields(ProjectFields projectFields, bool edit = false)
    {
      if (projectFields?.Description != null) _projectsPage.EnterDescription(projectFields.Description, edit);
      if (projectFields?.StartDate != null) _projectsPage.EnterStartDate(projectFields.StartDate, edit);
      if (projectFields?.EndDate != null) _projectsPage.EnterEndDate(projectFields.EndDate, edit);
      if (projectFields?.Estimator != null) _projectsPage.EnterEstimator(projectFields.Estimator, edit);
      if (projectFields?.ProjectManager != null) _projectsPage.EnterManager(projectFields.ProjectManager, edit);
      if (projectFields?.InternalId != null) _projectsPage.EnterInternalId(projectFields.InternalId, edit);
      if (projectFields?.AccountId != null) _projectsPage.EnterAccountId(projectFields.AccountId, edit);
      if (projectFields?.ERPJobCode != null) _projectsPage.EnterERPJobCode(projectFields.ERPJobCode, edit);

      if (edit)
      {
        if (projectFields?.InviteEmail != null)
        {
          _waitHelper.PowerNap("medium");
          _projectsPage.WaitUntilInviteEmailIsVisible();
          _waitHelper.PowerNap("medium");
          _projectsPage.ClickInviteEmailClear();
          _projectsPage.WaitUntilInviteEmailIsInvisible();
          _projectsPage.EditInviteEmail(projectFields.InviteEmail);
        }
      }
      else
      {
        if (projectFields?.InviteEmail != null) _projectsPage.EnterInviteEmail(projectFields.InviteEmail);
      }

      if (projectFields?.Address1 != null) EnterAddress(projectFields, edit);
    }

    public void ExtendedProjectPopUpPage(ProjectFields projectFields, bool navigate = false)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      if (navigate) NavigateToProjects();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _projectsPage.EnterProjectName(projectFields.Name);
      _projectsPage.EnterDescription(projectFields.Description);
      _projectsPage.EnterStartDate(projectFields.StartDate = DateTime.Today.ToString("MM/dd/yyyy"));
      _projectsPage.EnterEndDate(projectFields.EndDate = DateTime.Today.ToString("MM/dd/yyyy"));
      _projectsPage.EnterInviteEmail(projectFields.InviteEmail);
      _projectsPage.WaitUntilPopUpCreateButtonVisible();
      _projectsPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.IsCreateProjectPopUpNotDisplayed();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public string GetUrl() => _webDriverManager.WebDriver.Url;

    public void NavigateToProjects()
    {
      _waitHelper.PowerNap("large");
      _projectsPage.ClickProjectsLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.IsProjectsPageVisible();
    }

    public void OpenProject(string projectName)
    {
      _projectsPage.OpenProject(projectName);
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    private void WaitAndEditName(string newProjectName)
    {
      _projectsPage.WaitUntilNameExists();
      _waitHelper.PowerNap("large");
      _projectsPage.ClearProjectName();
      _waitHelper.PowerNap("large");
      _projectsPage.EditProjectName(newProjectName);
      _waitHelper.PowerNap("medium");
    }
  }
}
