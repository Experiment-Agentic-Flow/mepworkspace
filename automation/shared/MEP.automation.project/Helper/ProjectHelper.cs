
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.project.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;
using System.Threading;

namespace MEP.automation.project.Helper
{
  public class ProjectHelper : BasePageModel
  {
    private WebDriverManager _webDriverManager;
        
    public ProjectHelper(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }

    public void CreateProject(string ProjectName, string UrlName ="estimates")
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      CreateProjectPopUpPage createProjectPopUpPage = new CreateProjectPopUpPage(_webDriverManager);
      projectsPage.WaitUntilSpinnerIsNotVisible();
      projectsPage.ClickCreateProjectButton();
      createProjectPopUpPage.EnterProjectName(ProjectName);
      createProjectPopUpPage.ClickCreateButton();
      WaitHelper.WaitUntilUrlContains(UrlName, Times.MINUTE);
    }
    public void CancelCreateProject(string ProjectName)
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      CreateProjectPopUpPage createProjectPopUpPage = new CreateProjectPopUpPage(_webDriverManager);
      projectsPage.ClickCreateProjectButton();
      createProjectPopUpPage.EnterProjectName(ProjectName);
      createProjectPopUpPage.ClickCancelButton();
    }
    public void EditProject(string ProjectName,string newProjectName)
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      EditProjectPopUpPage editProjectPopUpPage = new EditProjectPopUpPage(_webDriverManager);
      projectsPage.ClickOnProjectName(ProjectName);
      projectsPage.ClickEditIcon();
      Thread.Sleep(Times.ONE_SECOND);
      editProjectPopUpPage.EditProjectName(newProjectName);
      editProjectPopUpPage.ClickSaveButton();
      WaitHelper.WaitUntilElementIsInvisible(By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"), Times.MINUTE);
    }
    public void CancelEditProject(string ProjectName,string newProjectName)
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      EditProjectPopUpPage editProjectPopUpPage = new EditProjectPopUpPage(_webDriverManager);
      projectsPage.ClickOnProjectName(ProjectName);
      projectsPage.ClickEditIcon();
      editProjectPopUpPage.EnterProjectName(newProjectName);
      editProjectPopUpPage.ClickCancelButton();
    }

    public void DeleteAllProjects()
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      DeleteProjectPopUpPage deleteProjectPopUpPage = new DeleteProjectPopUpPage(_webDriverManager);
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);

      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
      projectsPage.WaitUntilSpinnerIsNotVisible();
      projectsPage.WaitUntilProjectNameVisible();

      var count = projectsPage.ReturnNumberOfProjects();

      for (int i = 0; i < count; i++)
      {
        projectsPage.WaitUntilCreateButtonVisible();
        projectsPage.WaitUntilProjectNameVisible();
        projectsPage.ClickFirstProjectNameDisplayed();
        projectsPage.ClickDeleteIcon();
        deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
        projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
        projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      }
    }

    public void DeleteProject(string ProjectName)
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      DeleteProjectPopUpPage deleteProjectPopUpPage = new DeleteProjectPopUpPage(_webDriverManager);
      projectsPage.ClickOnProjectName(ProjectName);
      projectsPage.ClickDeleteIcon();
      deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
      WaitHelper.WaitUntilElementStalenessOf(projectsPage.returnElement(ProjectName));
    }
    public void CancelDeleteProject(string ProjectName)
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      DeleteProjectPopUpPage deleteProjectPopUpPage = new DeleteProjectPopUpPage(_webDriverManager);
      WebDriverWait wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.THIRTY_SECONDS));
      projectsPage.ClickOnProjectName(ProjectName);
      projectsPage.ClickDeleteIcon();
      deleteProjectPopUpPage.ClickCancelButtonInPrompt();
    }
    public void NavigateToProjects()
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      projectsPage.ClickProjectsLink();
      projectsPage.IsProjectsPageVisible();
    }
  }
}

