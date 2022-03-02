using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;
using System;

namespace MEP.automation.project.Pages
  {
  public class ProjectsPage : PageBase
    {
    private WebDriverContext _webDriverContext;
    public ProjectsPage(WebDriverContext webDriverContext) : base(webDriverContext)
      {
      _webDriverContext = webDriverContext;
      }
    //Elements
    public IWebElement UserProfileIcon => WebDriver.FindElement(By.Id("userSettings"));
    public IWebElement CreateProjectButton => WebDriver.FindElement(By.Id("createButton"));
    //Methods
    public Boolean IsUserProfileIconDisplayed => UserProfileIcon.Displayed;
    public void ClickCreateProjectButton()
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      WaitHelper waitHelper = new WaitHelper(_webDriverContext);

      waitHelper.WaitUntilUrlContains("projects");
      actionsHelper.Click(CreateProjectButton);
      }
    }
  }
