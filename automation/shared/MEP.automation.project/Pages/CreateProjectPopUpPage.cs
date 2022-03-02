using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.project.Pages
{
  public class CreateProjectPopUpPage : BasePageModel
  {
    public CreateProjectPopUpPage(WebDriverManager webDriverContext) : base(webDriverContext)
    {
    }

    private IWebElement _name => WebDriver.FindElement(By.Id("projectName"));
    private IWebElement _createButton => WebDriver.FindElement(By.Id("btnCreateProject"));
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("btnCancelProject"));
    private IWebElement _createProjectPopUpTitle => WebDriver.FindElement(By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
    //Methods
    public bool IsCreateProjectPopUpDisplayed()
    {
      ActionsHelper.MoveToElement(_createProjectPopUpTitle, By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
      return _createProjectPopUpTitle.Displayed;
    }
    public string GetCreateProjectPopUpTitle()
    {
      return _createProjectPopUpTitle.Text;
    }
    public void EnterProjectName(string ProjectName)
    {
      ActionsHelper.SendKeys(_name, ProjectName);
    }
    public void ClickCreateButton()
    {
      ActionsHelper.Click(_createButton);
    }
    public void ClickCancelButton()
    {
      ActionsHelper.Click(_cancelButton);
    }
  }
}
