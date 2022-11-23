using hcui_e2e.Helpers.Contacts;
using hcui_e2e.Pages.Contacts;
using MEP.automation.project.Pages;
using Shouldly;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ProjectsSteps
{
  [Binding]
  public class CreateProjectPopUpFeatureSteps
  {
    private ProjectsPage _projectsPage;
    private CreateProjectPopUpPage _createProjectsPopUpPage;

    public CreateProjectPopUpFeatureSteps(ProjectsPage projectsPage,
      CreateProjectPopUpPage createProjectPopUpPage)
    {
      _projectsPage = projectsPage;
      _createProjectsPopUpPage = createProjectPopUpPage;
    }

    [When(@"the estimator clicks on Create Project button")]
    public void WhenTheEstimatorClicksOnCreateProjectButton()
    {
      _projectsPage.ClickCreateProjectButton();
    }

    [Then(@"a pop up dialogue is displayed")]
    public void ThenAPopUpDialogueIsDisplayed()
    {
      Assert.True(_createProjectsPopUpPage.IsCreateProjectPopUpDisplayed());
    }

    [Then(@"Title of the pop up is ""(.*)""")]
    public void ThenTitleOfThePopUpIs(string p0)
    {
      Assert.Equal("Create Project", _createProjectsPopUpPage.GetCreateProjectPopUpTitle());
    }

    [When(@"clicks on cancel button on the pop up")]
    public void WhenClicksOnCancelButtonOnThePopUp()
    {
      _createProjectsPopUpPage.ClickCancelButton();
    }

    [Then(@"a pop up dialogue is closed")]
    public void ThenAPopUpDialogueIsClosed()
    {
      Assert.True(_createProjectsPopUpPage.IsCreateProjectPopUpNotDisplayed());
    }
  }
}
