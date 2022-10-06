using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class CreateProjectPopUpPage : BasePageModel
  {
    public CreateProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    // *********************************                   By Elements                   *****************************************************
    private By _byPagePopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");


    // *********************************                   IWebElements                  *****************************************************
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("btnCancelProject"));
    public IWebElement _createButton => WebDriver.FindElement(By.Id("btnCreateProject"));
    private IWebElement _createProjectPopUpTitle => WebDriver.FindElement(_byPagePopUp);
    private IWebElement _name => WebDriver.FindElement(By.Id("projectName"));
   
    
    // *********************************                   Methods                       *****************************************************
    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);

    public void ClickCreateButton() => ActionsHelper.Click(_createButton);

    public void EnterProjectName(string ProjectName) => ActionsHelper.SendKeys(_name, ProjectName);

    public string GetCreateProjectPopUpTitle()
    {
      return ActionsHelper.ReturnText(_createProjectPopUpTitle, _byPagePopUp);
    }

    public bool IsCreateProjectPopUpDisplayed()
    {
      ActionsHelper.MoveToElement(_createProjectPopUpTitle, _byPagePopUp);
      return ActionsHelper.IsElementDisplayed(_createProjectPopUpTitle);
    }             
  }
}
