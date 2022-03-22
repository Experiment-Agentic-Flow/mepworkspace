using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using MEP.automation.core.Helpers;

namespace MEP.automation.project.Pages
{
  public class ProjectsPage : BasePageModel
  {
    public ProjectsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    //Elements
    public IWebElement UserProfileIcon => WebDriver.FindElement(By.Id("userSettings"));
    public IWebElement CreateProjectButton => WebDriver.FindElement(By.Id("createButton"));
    public IWebElement ProjectsLink => WebDriver.FindElement(By.Id("menuProjects"));
    public IWebElement EditIcon => WebDriver.FindElement(By.Id("editButton"));
    public IWebElement DeleteIcon => WebDriver.FindElement(By.Id("deleteButton"));
   
    //Methods
    public bool IsUserProfileIconDisplayed => UserProfileIcon.Displayed;
    public bool IsCreateProjectButtonDisplayed => CreateProjectButton.Displayed;
    public void ClickCreateProjectButton()
    {
      WaitHelper.WaitUntilUrlContains("projects", 300);
      ActionsHelper.Click(CreateProjectButton);
    }

    /*public bool IsProjectDisplayedInGrid(string projectName)
    {
      return WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']")).Displayed;
    }*/

    public bool IsProjectDisplayedInGrid(string projectName)
    {
      bool isDisplayed;
      try
      {
        isDisplayed = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']")).Displayed;
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public int IsProjectNotDisplayedInGrid(string projectName)
    {
      return WebDriver.FindElements(By.CssSelector("div[title='" + projectName + "']")).Count;
    }
    public void ClickProjectsLink()
    {
      NavigationHelper.ClickOnNavigationLink(ProjectsLink);
      WaitHelper.WaitUntilUrlContains("projects", 300);
    }
    public void OpenProject(string projectName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
      ActionsHelper.DoubleClick(element);
    }
    public void ClickOnProjectName(string projectName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
      ActionsHelper.Click(element);
    }

    public void ClickEditIcon()
    {
      ActionsHelper.Click(EditIcon);
    }
    public void ClickDeleteIcon()
    {
      ActionsHelper.Click(DeleteIcon);
    }
  }
}
