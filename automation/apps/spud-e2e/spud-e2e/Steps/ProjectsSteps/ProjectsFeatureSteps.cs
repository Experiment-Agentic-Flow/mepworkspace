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

[assembly: CollectionBehavior(MaxParallelThreads = 1)]
namespace spud_e2e.Steps.ProjectsSteps
{
  [Binding]
  public sealed class ProjectsFeatureSteps
  {
    private EditProjectPopUpPage _editProjectPopUpPage;
    private ProjectFields _projectFieldsClass;
    private ProjectFieldsJsonData _projectFieldsJsonData;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private ScenarioContext _scenarioContext;
    private WebDriverManager _webDriverManager;    
    private string _originalProjectName;
    private string _updatedProjectName;    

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
      _projectsPage.DoubleClickOnProjectName(_originalProjectName);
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
      _projectHelper.EditProject(_originalProjectName, _updatedProjectName, _projectFieldsClass);
      _projectsPage.DoubleClickOnProjectName(_updatedProjectName);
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

    [When(@"the user selects a project with single click")]
    public void WhenTheUserSelectsAProjectWithSingleClick()
    {
      ProjectSetup(_projectFieldsClass);
      _projectsPage.ClickOnProjectName(_originalProjectName);
      _projectsPage.ClickOnSelectProjectButton();
    }

    [Then(@"the project information is stored in state")]
    public void ThenTheProjectInformationIsStoredInState()
    {
      AssertHelperForStateData();
      DeleteAllProjects();
    }

    [When(@"the user selects a project with double click")]
    public void WhenTheUserSelectsAProjectWithDoubleClick()
    {
      ProjectSetup(_projectFieldsClass);
      _projectsPage.DoubleClickOnProjectName(_originalProjectName);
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
      string licenseId = GetLicenseIdFromJson();
      Assert.Equal(_projectFieldsJsonData.NoProjects, _projectsPage.ReturnNoItemsMessage());
      Assert.Equal(licenseId, js.ExecuteScript("return JSON.parse(window.localStorage.getItem('projects')).connectLicenseId").ToString());
    }

    private void AssertHelper()
    {
      Assert.Equal(_projectFieldsJsonData.ProjectName, _editProjectPopUpPage.ReturnName(_projectFieldsJsonData.Attribute));
      Assert.Equal(_projectFieldsJsonData.InternalProjectId, _editProjectPopUpPage.ReturnInternalProjectId(_projectFieldsJsonData.Attribute));
      Assert.Equal(_projectFieldsJsonData.Description, _editProjectPopUpPage.ReturnDescription(_projectFieldsJsonData.Attribute));
      Assert.Equal(_projectFieldsJsonData.StartDate, _editProjectPopUpPage.ReturnStartDate(_projectFieldsJsonData.Attribute));
      Assert.Equal(_projectFieldsJsonData.EndDate, _editProjectPopUpPage.ReturnEndDate(_projectFieldsJsonData.Attribute));
      Assert.Equal(_projectFieldsJsonData.InviteEmail, _editProjectPopUpPage.ReturnInviteEmail());
      Assert.Equal(_projectFieldsJsonData.NumberOfInviteEmails, _editProjectPopUpPage.ReturnCountOfEmailAddress());            
    }

    private void AssertHelperForStateData()
    {
      // make a json with the different event names
      // assert on all events - seperate method for this and maybe feature file tests

      IJavaScriptExecutor js = (IJavaScriptExecutor)_webDriverManager.WebDriver;
      var eventName = js.ExecuteScript("return JSON.parse(window.localStorage.getItem('projects')).selectedProjectEvent.event").ToString();
      var eventProjectId = js.ExecuteScript("return JSON.parse(window.localStorage.getItem('projects')).selectedProjectEvent.projectId").ToString();
      var index = (_projectsPage.ReturnNumberOfProjects() - 1);      
      var createdProjectId = js.ExecuteScript($"return JSON.parse(window.localStorage.getItem('projects')).projects[{index}].id").ToString();
      Assert.Equal("OnProjectSelected", eventName);
      Assert.NotNull(eventProjectId);
      Assert.Equal(createdProjectId, eventProjectId);
    }

    private string GetLicenseIdFromJson()
    {
      var scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      return ConfigurationHelper.EnvironmentConfiguration.Logins.First(login => login.RegionIndustryId == scenarioRegionIndustry)
        .AdditionalUrlQueryParams.FirstOrDefault().Value;
    }

    private void InitializeProjectClass(int index)
    {
       _projectFieldsJsonData = JsonConvert.DeserializeObject<List<ProjectFieldsJsonData>>(File.ReadAllText(@"TestData/Projects/ProjectFieldsData.json"))[index];
      _projectFieldsClass.Description = _projectFieldsJsonData.Description;
      _projectFieldsClass.StartDate = _projectFieldsJsonData.StartDate;
      _projectFieldsClass.EndDate = _projectFieldsJsonData.EndDate;
      _projectFieldsClass.InviteEmail = _projectFieldsJsonData.InviteEmail;
      _projectFieldsClass.InternalId = _projectFieldsJsonData.InternalProjectId;
      if (index == 0)
      {
        _originalProjectName = _projectFieldsJsonData.ProjectName;
      }
      else if (index == 1)
      {
        _updatedProjectName = _projectFieldsJsonData.ProjectName;
      }
    }

    private void ProjectSetup(ProjectFields projectFields)
    {
      _projectHelper.CreateProject(_originalProjectName, _projectFieldsJsonData.URLContains, projectFields);
      _projectsPage.WaitForTinyBlueSpinnerToBeInvisible();     
    }    
  }
}
