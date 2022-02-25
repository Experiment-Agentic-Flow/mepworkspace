using hcui_e2e.Helper;
using hcui_e2e.Pages;
using MEP.automation.core.Steps.Logon;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Shouldly;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.Projects
  {
  [Binding]
  public class CreateProjectPopUpFeatureSteps
    {
    private WebDriverContext _webDriverContext;
    private ProjectHelper _projectHelper;
    private UserSettingsHelper _userSettingsHelper;
    private UserSettingsPage _userSettingsPage;
    private ProjectsPage _projectsPage;
    private CreateProjectPopUpPage _createProjectsPopUpPage;

    public CreateProjectPopUpFeatureSteps(WebDriverContext webDriverContext,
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

    [When(@"the user clicks on Create Project button")]
    public void WhenTheUserClicksOnCreateProjectButton()
      {
      Thread.Sleep(5000);
      _projectsPage.ClickCreateProjectButton();
      }

    [Then(@"a pop up dialogue is displayed")]
    public void ThenAPopUpDialogueIsDisplayed()
      {
      IShouldlyAssertionContext.Equals(_createProjectsPopUpPage.IsCreateProjectPopUpDisplayed(), true);
      }

    [Then(@"Title of the pop up is ""(.*)""")]
    public void ThenTitleOfThePopUpIs(string p0)
      {
      string title = _createProjectsPopUpPage.GetCreateProjectPopUpTitle();
      title.ShouldBe("Create Project");
      }

    [When(@"clicks on cancel button on the pop up")]
    public void WhenClicksOnCancelButtonOnThePopUp()
      {
      _createProjectsPopUpPage.ClickCancelButton();
      }

    [Then(@"a pop up dialogue is closed")]
    public void ThenAPopUpDialogueIsClosed()
      {
      IShouldlyAssertionContext.Equals(_createProjectsPopUpPage.IsCreateProjectPopUpDisplayed(), false);
      }
    }
  }
