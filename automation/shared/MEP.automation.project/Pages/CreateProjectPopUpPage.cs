using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class CreateProjectPopUpPage : BasePageModel
  {
    private IWebElement _name => WebDriver.FindElement(By.Id("projectName"));
    public IWebElement _createButton => WebDriver.FindElement(By.Id("btnCreateProject"));
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("btnCancelProject"));
    private IWebElement _createProjectPopUpTitle => WebDriver.FindElement(By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
    public CreateProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    public bool IsCreateProjectPopUpDisplayed()
    {
      ActionsHelper.MoveToElement(_createProjectPopUpTitle, By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
      return ActionsHelper.IsElementDisplayed(_createProjectPopUpTitle);
    }
    public string GetCreateProjectPopUpTitle()
    {
      return ActionsHelper.ReturnText(_createProjectPopUpTitle, By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
    }
    public void EnterProjectName(string ProjectName) => ActionsHelper.SendKeys(_name, ProjectName);

    public void ClickCreateButton() => ActionsHelper.Click(_createButton);

    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);
  }
}
