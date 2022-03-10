
using MEP.automation.core;
using MEP.automation.project.Pages;

namespace MEP.automation.project.Helper
{
  public class ProjectHelper
  {
    private WebDriverManager _webDriverManager;

    public ProjectHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }

    public void CreateProject(string ProjectName)
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      CreateProjectPopUpPage createProjectPopUpPage = new CreateProjectPopUpPage(_webDriverManager);

      projectsPage.ClickCreateProjectButton();
      createProjectPopUpPage.EnterProjectName(ProjectName);
      createProjectPopUpPage.ClickCreateButton();
    }
  }
}

