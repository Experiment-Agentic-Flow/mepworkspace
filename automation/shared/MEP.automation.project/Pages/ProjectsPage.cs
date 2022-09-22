using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using MEP.automation.core.Values;
using System.Linq;

namespace MEP.automation.project.Pages
{
  public class ProjectsPage : BasePageModel
  {
    public ProjectsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    string projectName;

    private By _byCreateButton = By.Id("createButton");
    private By _byProjectName = By.CssSelector("[data-test-field=\"name\"]");

    //Elements
    public IWebElement ProjectName => WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
    public IWebElement UserProfileIcon => WebDriver.FindElement(By.Id("userSettings"));
    public IWebElement CreateProjectButton => WebDriver.FindElement(By.Id("createButton"));
    public IWebElement ProjectsLink => WebDriver.FindElement(By.Id("menuProjects"));
    public IWebElement EditIcon => WebDriver.FindElement(By.Id("editButton"));
    public IWebElement DeleteIcon => WebDriver.FindElement(By.Id("deleteButton"));
    private IReadOnlyCollection<IWebElement> AllProjects => WebDriver.FindElements(By.CssSelector("div[data-test-field=name]"));
    public IWebElement Spinner => WebDriver.FindElement(By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]"));

    //Methods
    public bool IsUserProfileIconDisplayed => ActionsHelper.IsElementDisplayed(UserProfileIcon);

    public bool IsCreateProjectButtonDisplayed => ActionsHelper.IsElementDisplayed(CreateProjectButton);

    public void ClickCreateProjectButton()
    {
      WaitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      WaitUntilSpinnerIsNotVisible();
      WaitHelper.WaitUntilElementExists(_byCreateButton);
      WaitHelper.WaitUntilElementToBeClickable(CreateProjectButton);
      ActionsHelper.Click(CreateProjectButton);
    }

    public bool IsProjectDisplayedInGrid(string projectName)
    {
      bool isDisplayed;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(ProjectName, Times.MINUTE);
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public int ReturnNumberOfProjects() => ActionsHelper.ReturnCount(AllProjects, By.CssSelector("div[data-test-field=name]"));

    public void ClickProjectsLink()
    {
      NavigationHelper.ClickOnNavigationLink(ProjectsLink);
      WaitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
    }

    public void OpenProject(string projectName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
      ActionsHelper.DoubleClick(element, By.CssSelector("div[title='" + projectName + "']"));
    }

    public void ClickOnProjectName(string projectName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
      ActionsHelper.Click(element);
    }

    public void ClickEditIcon() => ActionsHelper.Click(EditIcon);

    public void ClickDeleteIcon() => ActionsHelper.Click(DeleteIcon);

    public IWebElement returnElement(string projectName)
    {
      return WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
    }

    public void ClickFirstProjectNameDisplayed() => ActionsHelper.Click(AllProjects.ElementAt(0));

    public void DoubleClickFirstProjectNameDisplayed() => ActionsHelper.DoubleClick(AllProjects.ElementAt(0), By.CssSelector("div[data-test-field=name]"));

    public void WaitUntilSpinnerIsNotVisible() => ActionsHelper.IsElementInvisible(By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]"));

    public void WaitUntilCreateButtonVisible() => ActionsHelper.IsElementVisible(_byCreateButton);

    public void WaitUntilProjectNameVisible()
    {
      WaitHelper.WaitUntilElementExists(_byCreateButton);
      ActionsHelper.IsElementVisible(_byProjectName);
    }
  }
}
