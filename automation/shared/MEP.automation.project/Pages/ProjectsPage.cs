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
    private By _byDeleteIcon = By.Id("deleteButton");
    private By _byEditIcon = By.Id("editButton");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _byProjectName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byProjectsLink = By.Id("menuProjects");
    private By _bySelectProjectButton = By.Id("selectToolbarButton");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byUserProfileIcon = By.Id("userSettings");

    
    // *********************************                   IReadOnlyCollection           *****************************************************
    private IReadOnlyCollection<IWebElement> _allProjects => WebDriver.FindElements(_byDataTestFieldName);


    // *********************************                   Methods                       *****************************************************
   
    public void ClickCreateProjectButton()
    {
      WaitHelper.WaitUntilUrlContains("projects");
      WaitUntilBigBlueSpinnerIsNotVisible();
      WaitHelper.WaitUntilElementExists(_byCreateButton);
      ActionsHelper.Click(_byCreateButton);
    }

    public void ClickDeleteIcon() => ActionsHelper.Click(_byDeleteIcon);

    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);

    public void ClickFirstProjectNameDisplayed() => ActionsHelper.Click(_allProjects.ElementAt(0));

    public void ClickOnProjectName(string projectName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
      ActionsHelper.Click(element);
    }

    public void ClickProjectsLink() => NavigationHelper.ClickOnNavigationLink(_byProjectsLink);

    public void ClickOnSelectProjectButton() => ActionsHelper.Click(_bySelectProjectButton);

    public void DoubleClickFirstProjectNameDisplayed() => ActionsHelper.DoubleClick(_allProjects.ElementAt(0), _byDataTestFieldName);

    public void DoubleClickOnProjectName(string projectName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));
      ActionsHelper.DoubleClick(element, _byDataTestFieldName);
    }

    public bool IsCreateProjectButtonDisplayed => ActionsHelper.IsElementDisplayed(_byCreateButton);    
    
    public bool IsProjectDisplayedInGrid(string title)
    {            
      bool isDisplayed;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(By.CssSelector("[title=\"" + title + "\"]"));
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

    public bool IsUserProfileIconDisplayed => ActionsHelper.IsElementDisplayed(_byUserProfileIcon);

    public void OpenProject(string projectName) => ActionsHelper.DoubleClick(By.CssSelector("div[title='" + projectName + "']"));
    
    public IWebElement returnElement(string projectName) => WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));

    public string ReturnNoItemsMessage() => ActionsHelper.ReturnText(_byNoItemsMessage);

    public int ReturnNumberOfProjects() => ActionsHelper.ReturnCount(_allProjects, By.CssSelector("div[data-test-field=name]"), 5000);

    public string ReturnProjectName(string title) => ActionsHelper.ReturnText(By.CssSelector("[title=\"" + title + "\"]"));

    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);

    public void WaitForBigOrangerSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigOrangerSpinner);

    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);

    public void WaitUntilCreateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateButton);

    public void WaitUntilProjectNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byProjectName);

    public void WaitUntilBigBlueSpinnerIsNotVisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);
  }
}
