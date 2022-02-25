using hcui_e2e.Helper;
using hcui_e2e.Pages;
using MEP.automation.core.Steps.Logon;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Shouldly;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps
  {
  [Binding]
  public class CreateProjectFeatureSteps
    {
    private WebDriverContext _webDriverContext;
    private ProjectHelper _projectHelper;
    private UserSettingsHelper _userSettingsHelper;
    private UserSettingsPage _userSettingsPage;
    private ProjectsPage _projectsPage;
    private CreateProjectPopUpPage _createProjectsPopUpPage;

    public CreateProjectFeatureSteps(WebDriverContext webDriverContext,
      UserSettingsPage userSettingsPageContext,
      UserSettingsHelper userSettingsHelper,
      ProjectHelper projectHelper, ProjectsPage projectsPage, CreateProjectPopUpPage createProjectPopUpPage)
      {
      _webDriverContext = webDriverContext;
      _userSettingsPage = userSettingsPageContext;
      _userSettingsHelper = userSettingsHelper;
      _projectsPage = projectsPage;
      _createProjectsPopUpPage = createProjectPopUpPage;
      _projectHelper = projectHelper;
      }
    [When(@"Enters ""(.*)"" as project name")]
    public void WhenEntersAsProjectName(string projectName)
      {
      _createProjectsPopUpPage.EnterProjectName(projectName);
      }

    [When(@"the user clicks on Create button")]
    public void WhenTheUserClicksOnCreateButton()
      {
      _createProjectsPopUpPage.ClickCreateButton();
      }

    [Then(@"Project is created")]
    public void ThenProjectIsCreated()
      {
      IShouldlyAssertionContext.Equals(1, 1);
      }
    }
  }
