
using MEP.automation.core.Steps.Logon;
using MEP.automation.project.Pages;

namespace MEP.automation.project.Helper
  {
  public class ProjectHelper
    {
    WebDriverContext _webDriverContext;

    public ProjectHelper(WebDriverContext webDriverContext)
      {
      _webDriverContext = webDriverContext;
      }

    public string GetUrl() => _webDriverContext.WebDriver.Url;
    public void CreateProject(string ProjectName)
      {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverContext);
      CreateProjectPopUpPage createProjectPopUpPage = new CreateProjectPopUpPage(_webDriverContext);

      projectsPage.ClickCreateProjectButton();
      createProjectPopUpPage.EnterProjectName(ProjectName);
      createProjectPopUpPage.ClickCreateButton();
      }
    }
  }

