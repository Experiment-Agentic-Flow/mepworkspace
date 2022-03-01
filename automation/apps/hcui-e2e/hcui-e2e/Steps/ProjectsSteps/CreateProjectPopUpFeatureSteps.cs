using MEP.automation.core.Steps.Logon;
using MEP.automation.project.Pages;
using Shouldly;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.Projects
{
  [Binding]
  public class CreateProjectPopUpFeatureSteps
  {
    private WebDriverContext _webDriverContext;
    private ProjectsPage _projectsPage;
    private CreateProjectPopUpPage _createProjectsPopUpPage;

    public CreateProjectPopUpFeatureSteps(WebDriverContext webDriverContext, ProjectsPage projectsPage,
      CreateProjectPopUpPage createProjectPopUpPage)
    {
      _webDriverContext = webDriverContext;
      _projectsPage = projectsPage;
      _createProjectsPopUpPage = createProjectPopUpPage;
    }

    [When(@"the user clicks on Create Project button")]
    public void WhenTheUserClicksOnCreateProjectButton()
    {
       _projectsPage.ClickCreateProjectButton();
    }

    [Then(@"a pop up dialogue is displayed")]
    public void ThenAPopUpDialogueIsDisplayed()
    {
      Equals(_createProjectsPopUpPage.IsCreateProjectPopUpDisplayed(), true);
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
      Equals(_createProjectsPopUpPage.IsCreateProjectPopUpDisplayed(), false);
    }
  }
}
