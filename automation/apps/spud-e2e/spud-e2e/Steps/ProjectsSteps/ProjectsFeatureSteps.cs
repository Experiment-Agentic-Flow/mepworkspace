using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using OpenQA.Selenium;
using spud_e2e.TestData;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Http;
using TechTalk.SpecFlow;
using Xunit;

namespace spud_e2e.Steps.ProjectsSteps
{
  [Binding]
  public sealed class ProjectsFeatureSteps
  {
    private EditProjectPopUpPage _editProjectPopUpPage;
    private ProjectFields _projectFieldsClass;
    private ProjectFieldsJsonData projectFieldsJsonData;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private ScenarioContext _scenarioContext;
    private WebDriverManager _webDriverManager;    
    private string originalProjectName;
    private string updatedProjectName;    

    public ProjectsFeatureSteps(EditProjectPopUpPage editProjectPopUpPage, ProjectFields projectFields, ProjectHelper projectHelper,
                                ProjectsPage projectsPage, ScenarioContext scenarioContext, WebDriverManager webDriverManager)
    {      
      _editProjectPopUpPage = editProjectPopUpPage;      
      _projectFieldsClass = projectFields;
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      InitializeProjectClass(0);
    }

    [Given(@"the user for (.*) has logged in")]
    public void GivenTheUserForHasLoggedIn(string regionIndustry)
    {
      _webDriverManager.SwitchWebDriver(regionIndustry);
    }

    [When(@"the user creates a project")]
    public void WhenTheUserCreatesAProject()
    {
      ProjectSetup(_projectFieldsClass);
      _projectsPage.DoubleClickOnProjectName(originalProjectName);
      _projectsPage.ClickEditIcon();
      _editProjectPopUpPage.WaitUntilInviteEmailIsVisible();
    }

    [Then(@"the project is created")]
    public void ThenTheProjectIsCreated()
    {
      AssertHelper();
      _editProjectPopUpPage.ClickCancelButton();
      DeleteAllProjects();
    }

    [When(@"the user edits a project")]
    public void WhenTheUserEditsAProject()
    {
      ProjectSetup(_projectFieldsClass);
      InitializeProjectClass(1);
      _projectHelper.EditProject(originalProjectName, updatedProjectName, _projectFieldsClass);
      _projectsPage.DoubleClickOnProjectName(updatedProjectName);
      _projectsPage.ClickEditIcon();
      _editProjectPopUpPage.WaitUntilInviteEmailIsVisible();
      _editProjectPopUpPage.WaitUntilInternalProjectIdIsVisible();
    }

    [Then(@"the project is updated")]
    public void ThenTheProjectIsUpdated()
    {
      AssertHelper();
      _editProjectPopUpPage.ClickCancelButton();
      DeleteAllProjects();
    }

    public async void DeleteAllProjects()
    {
      // used to execute java script on web page
      IJavaScriptExecutor js = (IJavaScriptExecutor)_webDriverManager.WebDriver;
      
      // count of projects displayed on page
      var count = _projectsPage.ReturnNumberOfProjects();
      string[] projects = new string[count];
      // loop through and grab project id's from state
      for (int i = 0; i < count; i++)
      {
        projects[i] = js.ExecuteScript($"return JSON.parse(window.localStorage.getItem('projects')).projects[{i}].id").ToString();
      }

      string extendedProjectsServiceUrl = "https://dev-services.trimbleplatform.ninja/extendedprojects/procurementprojects/";
      // grab access token from state
      var accessToken = js.ExecuteScript("return JSON.parse(window.localStorage.getItem('mepauthenticate')).token.accessToken");

      using var httpClient = new HttpClient();
      // loop through and delete each project with API call to DELETE /extendedprojects/procurementprojects/{id}
      for (int i = 0; i < count; i++)
      {
        try
        {          
          using var httpRequestMessage = new HttpRequestMessage(HttpMethod.Delete, extendedProjectsServiceUrl + projects[i]);
          if (accessToken != null)
          {
            httpRequestMessage.Headers.Add("Authorization", $"Bearer {accessToken}");
          }
          HttpResponseMessage response = await httpClient.SendAsync(httpRequestMessage).ConfigureAwait(false);
          _webDriverManager.WebDriver.Navigate().Refresh();
          _projectsPage.WaitUntilCreateButtonVisible();
          if (!response.IsSuccessStatusCode)
          {
            throw new Exception($"{response.StatusCode} {await response.Content.ReadAsStringAsync().ConfigureAwait(false)}");
          }
        }
        catch (Exception ex)
        {
          throw ex;
        }
      }
      string _licenseId = GetLicenseIdFromJson();
      Assert.Equal(projectFieldsJsonData.NoProjects, _projectsPage.ReturnNoItemsMessage());
      Assert.Equal(_licenseId, js.ExecuteScript("return JSON.parse(window.localStorage.getItem('projects')).connectLicenseId").ToString());
    }

    private void AssertHelper()
    {
      Assert.Equal(projectFieldsJsonData.ProjectName, _editProjectPopUpPage.ReturnName(projectFieldsJsonData.Attribute));
      Assert.Equal(projectFieldsJsonData.InternalProjectId, _editProjectPopUpPage.ReturnInternalProjectId(projectFieldsJsonData.Attribute));
      Assert.Equal(projectFieldsJsonData.Description, _editProjectPopUpPage.ReturnDescription(projectFieldsJsonData.Attribute));
      Assert.Equal(projectFieldsJsonData.StartDate, _editProjectPopUpPage.ReturnStartDate(projectFieldsJsonData.Attribute));
      Assert.Equal(projectFieldsJsonData.EndDate, _editProjectPopUpPage.ReturnEndDate(projectFieldsJsonData.Attribute));
      Assert.Equal(projectFieldsJsonData.InviteEmail, _editProjectPopUpPage.ReturnInviteEmail());
      Assert.Equal(projectFieldsJsonData.NumberOfInviteEmails, _editProjectPopUpPage.ReturnCountOfEmailAddress());            
    }

    private void InitializeProjectClass(int index)
    {
       projectFieldsJsonData = JsonConvert.DeserializeObject<List<ProjectFieldsJsonData>>(File.ReadAllText(@"TestData/Projects/ProjectFieldsData.json"))[index];
      _projectFieldsClass.Description = projectFieldsJsonData.Description;
      _projectFieldsClass.StartDate = projectFieldsJsonData.StartDate;
      _projectFieldsClass.EndDate = projectFieldsJsonData.EndDate;
      _projectFieldsClass.InviteEmail = projectFieldsJsonData.InviteEmail;
      _projectFieldsClass.InternalId = projectFieldsJsonData.InternalProjectId;
      if (index == 0)
      {
        originalProjectName = projectFieldsJsonData.ProjectName;
      }
      else if (index == 1)
      {
        updatedProjectName = projectFieldsJsonData.ProjectName;
      }
    }

    private void ProjectSetup(ProjectFields projectFields)
    {
      _projectHelper.CreateProject(originalProjectName, projectFieldsJsonData.URLContains, projectFields);
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();     
    }

    private string GetLicenseIdFromJson()
    {
      var scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      var login = ConfigurationHelper.EnvironmentConfiguration.Logins.First(login => login.RegionIndustryId == scenarioRegionIndustry);
      string licenseId = ConfigurationHelper.EnvironmentConfiguration.Logins.FirstOrDefault().AdditionalUrlQueryParams.FirstOrDefault().Value;
      return licenseId;
    }
  }
}
