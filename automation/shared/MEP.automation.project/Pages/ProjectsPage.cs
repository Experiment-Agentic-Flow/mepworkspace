using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;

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
    //Methods
    public bool IsUserProfileIconDisplayed => UserProfileIcon.Displayed;
    public void ClickCreateProjectButton()
    {
      WaitHelper.WaitUntilUrlContains("projects", 300);
      ActionsHelper.Click(CreateProjectButton);
    }
  }
}
