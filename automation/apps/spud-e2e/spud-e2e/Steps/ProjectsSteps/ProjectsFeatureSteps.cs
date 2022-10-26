using MEP.automation.core;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using spud_e2e.TestData;
using System;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace spud_e2e.Steps.ProjectsSteps
{
  [Binding]
  [Collection("e2eCollection")]
  public sealed class ProjectsFeatureSteps
  {
    private EditProjectPopUpPage _editProjectPopUpPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private WebDriverManager _webDriverManager;

    public string date_time = DateTime.Now.ToString("yyyyMMddHHmmssfff");
    ProjectFieldsData projectFieldsData = JsonConvert.DeserializeObject<List<ProjectFieldsData>>(File.ReadAllText(@"TestData/Projects/ProjectFieldsData.json"))[0];    

    public ProjectsFeatureSteps(EditProjectPopUpPage editProjectPopUpPage, ProjectFields projectFields, ProjectHelper projectHelper,
                                ProjectsPage projectsPage, WebDriverManager webDriverManager)
    {
      _editProjectPopUpPage = editProjectPopUpPage;      
      _projectFields = projectFields;
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
      _webDriverManager = webDriverManager;
      _projectFields.ProjectDescription = projectFieldsData.Description;
      _projectFields.ProjectStartDate = projectFieldsData.StartDate;
      _projectFields.ProjectEndDate = projectFieldsData.EndDate;
      _projectFields.ProjectInviteEmail = projectFieldsData.InviteEmail;
      _projectFields.ProjectInternalId = projectFieldsData.InternalProjectId;
    }

    [Given(@"the user for (.*) has logged in")]
    public void GivenTheUserForHasLoggedIn(string regionIndustry)
    {
      _webDriverManager.SwitchWebDriver(regionIndustry);
    }

    [When(@"the user creates a project")]
    public void WhenTheUserCreatesAProject()
    {
      _projectHelper.CreateProject(projectFieldsData.ProjectName + date_time, projectFieldsData.URLContains, _projectFields);
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      _projectsPage.DoubleClickFirstProjectNameDisplayed();
      _projectsPage.ClickEditIcon();
      _editProjectPopUpPage.WaitUntilInviteEmailIsVisible();
    }

    [Then(@"the project is created")]
    public void ThenTheProjectIsCreated()
    {
      Assert.Equal(projectFieldsData.ProjectName + date_time, _editProjectPopUpPage.ReturnName());
      Assert.Equal(projectFieldsData.InternalProjectId, _editProjectPopUpPage.ReturnInternalProjectId());
      Assert.Equal(projectFieldsData.Description, _editProjectPopUpPage.ReturnDescription());
      Assert.Equal(projectFieldsData.StartDate, _editProjectPopUpPage.ReturnStartDate());
      Assert.Equal(projectFieldsData.EndDate, _editProjectPopUpPage.ReturnEndDate());
      Assert.Equal(projectFieldsData.InviteEmail, _editProjectPopUpPage.ReturnInviteEmail());
    }
  }
}
