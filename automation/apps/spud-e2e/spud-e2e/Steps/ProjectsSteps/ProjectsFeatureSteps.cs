using MEP.automation.core;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using OpenQA.Selenium;
using spud_e2e.TestData;
using System;
using System.Collections.Generic;
using System.IO;
using System.Net.Http;
using TechTalk.SpecFlow;
using Xunit;

namespace spud_e2e.Steps.ProjectsSteps
{
  [Binding]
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
      _projectFields.Description = projectFieldsData.Description;
      _projectFields.StartDate = projectFieldsData.StartDate;
      _projectFields.EndDate = projectFieldsData.EndDate;
      _projectFields.InviteEmail = projectFieldsData.InviteEmail;
      _projectFields.InternalId = projectFieldsData.InternalProjectId;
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
      var attribute = "value";
      Assert.Equal(projectFieldsData.ProjectName + date_time, _editProjectPopUpPage.ReturnName(attribute));
      Assert.Equal(projectFieldsData.InternalProjectId, _editProjectPopUpPage.ReturnInternalProjectId(attribute));
      Assert.Equal(projectFieldsData.Description, _editProjectPopUpPage.ReturnDescription(attribute));
      Assert.Equal(projectFieldsData.StartDate, _editProjectPopUpPage.ReturnStartDate(attribute));
      Assert.Equal(projectFieldsData.EndDate, _editProjectPopUpPage.ReturnEndDate(attribute));
      Assert.Equal(projectFieldsData.InviteEmail, _editProjectPopUpPage.ReturnInviteEmail());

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

      Assert.Equal(projectFieldsData.NoProjects, _projectsPage.ReturnNoItemsMessage());
    }
  }
}
