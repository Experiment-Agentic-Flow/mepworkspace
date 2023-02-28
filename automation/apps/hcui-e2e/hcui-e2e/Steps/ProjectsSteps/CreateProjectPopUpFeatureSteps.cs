using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ProjectsSteps
{
  [Binding]
  public class CreateProjectPopUpFeatureSteps
  {
    private ProjectsPage _projectsPage;
    private CreateProjectPopUpPage _createProjectPopUpPage;
    private WaitHelper _waitHelper;
    private Spinners _spinner;

    public CreateProjectPopUpFeatureSteps(ProjectsPage projectsPage, CreateProjectPopUpPage createProjectPopUpPage, WaitHelper waitHelper, Spinners spinner)
    {
      _projectsPage = projectsPage;
      _createProjectPopUpPage = createProjectPopUpPage;
      _waitHelper = waitHelper;
      _spinner = spinner;
    }

    [When(@"the estimator clicks on Create Project button")]
    public void WhenTheEstimatorClicksOnCreateProjectButton()
    {
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _createProjectPopUpPage.WaitUntilCancelButtonIsVisible();
    }

    [Then(@"a pop up dialogue is displayed")]
    public void ThenAPopUpDialogueIsDisplayed()
    {
      Assert.True(_createProjectPopUpPage.IsCreateProjectPopUpDisplayed());
    }

    [Then(@"Title of the pop up is ""(.*)""")]
    public void ThenTitleOfThePopUpIs(string p0)
    {
      Assert.Equal("Create Project", _createProjectPopUpPage.GetCreateProjectPopUpTitle());
    }

    [When(@"clicks on cancel button on the pop up")]
    public void WhenClicksOnCancelButtonOnThePopUp()
    {
      _createProjectPopUpPage.WaitUntilCreateProjectPopUpIsVisible();
      _createProjectPopUpPage.WaitUntilCancelButtonIsVisible();
      _createProjectPopUpPage.ClickCancelButton();
      _createProjectPopUpPage.WaitUntilCreateProjectPopUpIsNotVisible();
    }

    [Then(@"a pop up dialogue is closed")]
    public void ThenAPopUpDialogueIsClosed()
    {
      Assert.True(_createProjectPopUpPage.IsCreateProjectPopUpNotDisplayed());
    }
  }
}
