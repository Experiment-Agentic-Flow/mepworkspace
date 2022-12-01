using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.project.Pages
{
  public class ProjectsPage : BasePageModel
  {
    public ProjectsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    string projectName;

    // *********************************                   By Elements                   *****************************************************
    private By _byBigBlueSpinner = By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byBigOrangerSpinner = By.CssSelector("[style=\"max-height: 96px; max-width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byCreateButton = By.Id("createButton");
    private By _byDataTestFieldName = By.CssSelector("div[data-test-field=name]");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _byProjectName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");


    // *********************************                   IWebElements                  *****************************************************
    private IWebElement _createProjectButton => WebDriver.FindElement(_byCreateButton);
    private IWebElement _deleteIcon => WebDriver.FindElement(By.Id("deleteButton"));
    private IWebElement _editIcon => WebDriver.FindElement(By.Id("editButton"));
    private IWebElement _noItemsMessage => WebDriver.FindElement(_byNoItemsMessage);
    private IWebElement _projectName => WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
    private IWebElement _projectsLink => WebDriver.FindElement(By.Id("menuProjects"));
    private IWebElement _selectProjectButton => WebDriver.FindElement(By.Id("selectToolbarButton"));
    private IWebElement _spinner => WebDriver.FindElement(_byBigBlueSpinner);
    private IWebElement _userProfileIcon => WebDriver.FindElement(By.Id("userSettings"));


    // *********************************                   IReadOnlyCollection           *****************************************************
    private IReadOnlyCollection<IWebElement> _allProjects => WebDriver.FindElements(_byDataTestFieldName);


    // *********************************                   Methods                       *****************************************************
   
    public void ClickCreateProjectButton()
    {
      WaitHelper.WaitUntilUrlContains("projects");
      WaitUntilBigBlueSpinnerIsNotVisible();
      WaitHelper.WaitUntilElementExists(_byCreateButton);
      WaitHelper.WaitUntilElementToBeClickable(_createProjectButton);
      ActionsHelper.Click(() => _createProjectButton);
    }

    public void ClickDeleteIcon() => ActionsHelper.Click(() => _deleteIcon);

    public void ClickEditIcon() => ActionsHelper.Click(() => _editIcon);

    public void ClickFirstProjectNameDisplayed() => ActionsHelper.Click(() => _allProjects.ElementAt(0));

    public void ClickOnProjectName(string projectName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
      ActionsHelper.Click(() => element);
    }

    public void ClickProjectsLink() => NavigationHelper.ClickOnNavigationLink(_projectsLink);

    public void ClickOnSelectProjectButton() => ActionsHelper.Click(() => _selectProjectButton);

    public void DoubleClickFirstProjectNameDisplayed() => ActionsHelper.DoubleClick(() => _allProjects.ElementAt(0), _byDataTestFieldName);

    public void DoubleClickOnProjectName(string projectName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
      ActionsHelper.DoubleClick(() => element, _byDataTestFieldName);
    }

    public bool IsCreateProjectButtonDisplayed => ActionsHelper.IsElementDisplayed(() => _createProjectButton);    
    
    public bool IsProjectDisplayedInGrid(string title)
    {            
      bool isDisplayed;
      try
      {
        IWebElement ProjectName = WebDriver.FindElement(By.CssSelector("[title=\"" + title + "\"]"));
        isDisplayed = ActionsHelper.IsElementDisplayed(() => ProjectName);
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public void IsProjectsPageVisible()
    {
      WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);
      WaitHelper.WaitUntilElementExists(_byCreateButton);
      WaitHelper.WaitUntilUrlContains("projects");
    }

    public bool IsUserProfileIconDisplayed => ActionsHelper.IsElementDisplayed(() => _userProfileIcon);      

    public void OpenProject(string projectName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
      ActionsHelper.DoubleClick(() => element, By.CssSelector("div[title='" + projectName + "']"));
    }
    
    public IWebElement returnElement(string projectName) => WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));

    public string ReturnNoItemsMessage() => ActionsHelper.ReturnText(() => _noItemsMessage, _byNoItemsMessage);

    public int ReturnNumberOfProjects() => ActionsHelper.ReturnCount(() => _allProjects, By.CssSelector("div[data-test-field=name]"));

    public string ReturnProjectName(string title)
    {
      IWebElement ProjectName = WebDriver.FindElement(By.CssSelector("[title=\"" + title + "\"]"));
      return ActionsHelper.ReturnText(() => ProjectName, By.CssSelector("[title=\"" + title + "\"]"));
    }

    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);

    public void WaitForBigOrangerSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigOrangerSpinner);

    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);

    public void WaitUntilCreateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateButton);

    public void WaitUntilProjectNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byProjectName);

    public void WaitUntilBigBlueSpinnerIsNotVisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);
  }
}
