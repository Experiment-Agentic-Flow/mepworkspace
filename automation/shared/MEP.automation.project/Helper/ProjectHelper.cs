
using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;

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

    public void CreateProject(string ProjectName)
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      CreateProjectPopUpPage createProjectPopUpPage = new CreateProjectPopUpPage(_webDriverManager);
      projectsPage.ClickCreateProjectButton();
      createProjectPopUpPage.EnterProjectName(ProjectName);
      createProjectPopUpPage.ClickCreateButton();
      WaitHelper.WaitUntilUrlContains("estimates", 300);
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
      editProjectPopUpPage.EnterProjectName(newProjectName);
      editProjectPopUpPage.ClickSaveButton();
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

    public void DeleteProject(string ProjectName)
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      DeleteProjectPopUpPage deleteProjectPopUpPage = new DeleteProjectPopUpPage(_webDriverManager);
      projectsPage.ClickOnProjectName(ProjectName);
      projectsPage.ClickDeleteIcon();
      deleteProjectPopUpPage.ClickYesDeleteButtonInPrompt();
      WaitHelper.WaitUntilElementToBeClickable(projectsPage.CreateProjectButton);
    }
    public void CancelDeleteProject(string ProjectName)
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      DeleteProjectPopUpPage deleteProjectPopUpPage = new DeleteProjectPopUpPage(_webDriverManager);
      WebDriverWait wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(15));
      projectsPage.ClickOnProjectName(ProjectName);
      projectsPage.ClickDeleteIcon();
      deleteProjectPopUpPage.ClickCancelButtonInPrompt();
    }
  }
}

