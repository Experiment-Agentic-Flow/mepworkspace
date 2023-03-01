using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class ProjectsPage : BasePageModel
  {
    public ProjectsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Elements

    // *********************************                   By Elements                   *****************************************************

    private By _byCreateButton = By.Id("createButton");
    private By _byDataTestFieldName = By.CssSelector("div[data-test-field=name]");
    private By _byDeleteIcon = By.Id("deleteButton");
    private By _byEditIcon = By.Id("editButton");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _byProjectName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byProjectsLink = By.Id("menuProjects");
    private By _bySelectProjectButton = By.Id("selectToolbarButton");
    
    #endregion

    #region methods

    // *********************************                   Methods                       *****************************************************
    
    public void ClickCreateProjectButton() => ActionsHelper.Click(_byCreateButton);

    public void ClickDeleteIcon() => ActionsHelper.Click(_byDeleteIcon);

    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);

    public void ClickFirstProjectNameDisplayed() => ActionsHelper.Click(_byDataTestFieldName, index: 0);

    public void ClickOnProjectName(string projectName) => ActionsHelper.Click(By.CssSelector("div[title='" + projectName + "']"));

    public void ClickProjectsLink() => ActionsHelper.Click(_byProjectsLink);

    public void ClickOnSelectProjectButton() => ActionsHelper.Click(_bySelectProjectButton);

    public void DoubleClickFirstProject() => ActionsHelper.DoubleClick(_byProjectName, index: 0);

    public void DoubleClickOnProjectName(string projectName) => ActionsHelper.DoubleClick(By.CssSelector("div[title='" + projectName + "']"));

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

    // todo - fix this or remove
    public void IsProjectsPageVisible()
    {
      WaitHelper.WaitUntilElementExists(_byCreateButton);
      WaitHelper.WaitUntilUrlContains("projects");
    }

    public void OpenProject(string projectName) => ActionsHelper.DoubleClick(By.CssSelector("div[title='" + projectName + "']"));
    
    public IWebElement returnElement(string projectName) => WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));

    public string ReturnNoItemsMessage() => ActionsHelper.ReturnText(_byNoItemsMessage);
        
    public int ReturnNumberOfProjects() => ActionsHelper.ReturnCount(_byDataTestFieldName, 5000);

    public void WaitUntilCreateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateButton);

    public void WaitUntilProjectNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byProjectName);

    #endregion
  }
}
