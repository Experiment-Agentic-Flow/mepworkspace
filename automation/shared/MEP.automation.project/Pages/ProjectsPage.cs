using MEP.automation.core.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;
using System;

namespace MEP.automation.project.Pages
  {
  public class ProjectsPage : PageBase
    {
    public ProjectsPage(WebDriverContext webDriverContext) : base(webDriverContext)
      {
      }
    public IWebElement UserProfileIcon => WebDriver.FindElement(By.Id("userSettings"));

    public Boolean IsUserProfileIconDisplayed => UserProfileIcon.Displayed;

    public IWebElement CreateProjectButton => WebDriver.FindElement(By.Id("createButton"));
    public IWebElement DeleteProjectIcon => WebDriver.FindElement(By.Id(""));
    public void ClickCreateProjectButton() => CreateProjectButton.Click();
    }
  }
