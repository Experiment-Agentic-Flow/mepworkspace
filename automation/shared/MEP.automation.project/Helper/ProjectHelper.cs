using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;

namespace MEP.automation.project.Helper
{
  public class ProjectHelper : BasePageModel
  {
    private ProjectFields _createProjectData = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"../../../TestData/estimateData.json"))[0];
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

    public void CancelCreateProject(string projectName)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _projectsPage.EnterProjectName(projectName);
      _projectsPage.ClickCancelButton();
    }

    public void CancelDeleteProject(string projectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickDeleteIcon();
      _deleteProjectPopUpPage.ClickCancelButtonInPrompt();
    }

    public void CancelEditProject(string projectName, string newProjectName)
    {
      _projectsPage.ClickOnProjectName(projectName);
      _projectsPage.ClickEditIcon();
      WaitAndEditName(newProjectName);
      _projectsPage.ClickCancelButton();
    }

    public void CreateProject(string projectName, ProjectFields projectFields = null)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _projectsPage.EnterProjectName(projectName);
      _waitHelper.PowerNap();
      if (projectFields?.Description != null) _projectsPage.EnterDescription(projectFields.Description);
      if (projectFields?.StartDate != null) _projectsPage.EnterStartDate(projectFields.StartDate);
      if (projectFields?.EndDate != null) _projectsPage.EnterEndDate(projectFields.EndDate);
      if (projectFields?.InviteEmail != null) _projectsPage.EnterInviteEmail(projectFields.InviteEmail);
      if (projectFields?.Estimator != null) _projectsPage.EnterEstimator(projectFields.Estimator);
      if (projectFields?.ProjectManager != null) _projectsPage.EnterManager(projectFields.ProjectManager);
      if (projectFields?.InternalId != null) _projectsPage.EnterInternalId(projectFields.InternalId);
      if (projectFields?.AccountId != null) _projectsPage.EnterAccountId(projectFields.AccountId);
      if (projectFields?.ERPJobCode != null) _projectsPage.EnterERPJobCode(projectFields.ERPJobCode);
      if (projectFields?.Address1 != null) EnterAddress(projectFields);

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
      _waitHelper.WaitUntilElementStalenessOf(_projectsPage.ReturnElement(projectName));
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
        _projectsPage.WaitUntilInviteEmailIsInvisible();
        _projectsPage.EditInviteEmail(projectFields.InviteEmail);
      }
      _waitHelper.PowerNap("medium");
      WaitAndEditName(newProjectName);
      _waitHelper.PowerNap();

      if (projectFields?.Description != null) _projectsPage.EnterDescription(projectFields.Description, true);
      if (projectFields?.StartDate != null) _projectsPage.EnterStartDate(projectFields.StartDate, true);
      if (projectFields?.EndDate != null) _projectsPage.EnterEndDate(projectFields.EndDate, true);
      if (projectFields?.Estimator != null) _projectsPage.EnterEstimator(projectFields.Estimator, true);
      if (projectFields?.ProjectManager != null) _projectsPage.EnterManager(projectFields.ProjectManager, true);
      if (projectFields?.InternalId != null) _projectsPage.EnterInternalId(projectFields.InternalId, true);
      if (projectFields?.AccountId != null) _projectsPage.EnterAccountId(projectFields.AccountId, true);
      if (projectFields?.ERPJobCode != null) _projectsPage.EnterERPJobCode(projectFields.ERPJobCode, true);
      if (projectFields?.Address1 != null) EnterAddress(projectFields, true);

      _projectsPage.ClickSaveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _projectsPage.WaitUntilPopUpInvisible();
      _waitHelper.PowerNap("medium");
    }

    public void EnterAddress(ProjectFields projectFields, bool edit = false)
    {
      if (edit) _projectsPage.ClickProjectAddressTabForEdit();
      else _projectsPage.ClickProjectAddressTab();
      _projectsPage.EnterCountry(projectFields.Country, edit);
      _projectsPage.EnterAddress1(projectFields.Address1, edit);
      _projectsPage.EnterAddress2(projectFields.Address2, edit);
      _projectsPage.EnterCity(projectFields.City, edit);
      _projectsPage.EnterState(projectFields.State, edit);
      _projectsPage.EnterPostalCode(projectFields.PostalCode, edit);
    }

    public void ExtendedProjectPopUpPage(ProjectFields projectFields)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _projectsPage.EnterProjectName(projectFields.Name);
      _projectsPage.EnterDescription(projectFields.Description);
      _projectsPage.EnterStartDate(projectFields.StartDate = DateTime.Today.ToString("MM/dd/yyyy"));
      _projectsPage.EnterEndDate(projectFields.EndDate = DateTime.Today.ToString("MM/dd/yyyy"));
      _projectsPage.EnterInviteEmail(projectFields.InviteEmail);
      _waitHelper.PowerNap();
      _projectsPage.WaitUntilPopUpCreateButtonVisible();
      _projectsPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap();
      _projectsPage.IsCreateProjectPopUpNotDisplayed();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public string GetUrl() => _webDriverManager.WebDriver.Url;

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
