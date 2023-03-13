using MEP.automation.core.Helpers;
using MEP.automation.core;
using TechTalk.SpecFlow;
using OpenQA.Selenium;

namespace liveCount_e2e.Pages.Jobs
{
  [Binding]
  public class ProjectsPage : BasePageModel
  {
    public ProjectsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    #region By Locators

    private By _byJobsWithoutProjectsLink = By.Id("jobsWithoutProjectsLink");

    #endregion;

    #region Methods

    public void ClickJobsWithoutProjectsLink() => ActionsHelper.Click(_byJobsWithoutProjectsLink);
    public void IsJobsWithoutProjectsLinkDisplayed() => ActionsHelper.IsElementVisible(_byJobsWithoutProjectsLink);

    #endregion
  }
}
