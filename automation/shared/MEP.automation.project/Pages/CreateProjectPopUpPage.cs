using MEP.automation.core.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;
using System;
using System.Threading;

namespace MEP.automation.project.Pages
{
  public class CreateProjectPopUpPage : PageBase
  {
    public CreateProjectPopUpPage(WebDriverContext webDriverContext) : base(webDriverContext)
    {

    }
    private IWebElement Name => WebDriver.FindElement(By.Id("projectName"));
    private IWebElement CreateButton => WebDriver.FindElement(By.Id("btnCreateProject"));
    private IWebElement CancelButton => WebDriver.FindElement(By.Id("btnCancelProject"));
    private IWebElement CreateProjectPopUpTitle => WebDriver.FindElement(By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));

    public bool IsCreateProjectPopUpDisplayed()
    {
      Thread.Sleep(1000);
      CreateProjectPopUpTitle.Click();
      return CreateProjectPopUpTitle.Displayed;
    }

    public string GetCreateProjectPopUpTitle()
    {
      return CreateProjectPopUpTitle.Text;
    }

    public void EnterProjectName(string ProjectName)
    {
      Name.Click();
      Name.Clear();
      Name.SendKeys(ProjectName);
    }

    public void ClickCreateButton() => CreateButton.Click();
    public void ClickCancelButton() => CancelButton.Click();
  }
}
