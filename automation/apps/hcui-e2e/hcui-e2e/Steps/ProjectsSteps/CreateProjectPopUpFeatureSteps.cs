using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ProjectsSteps
{
  [Binding]
  public class CreateProjectPopUpFeatureSteps
  {
    private ProjectsPage _projectsPage;
    private WaitHelper _waitHelper;
    private Spinners _spinner;
    private ProjectHelper _projectHelper;

    public CreateProjectPopUpFeatureSteps(ProjectHelper projectHelper, ProjectsPage projectsPage, WaitHelper waitHelper, Spinners spinner)
    {
      _projectsPage = projectsPage;
      _waitHelper = waitHelper;
      _spinner = spinner;
      _projectHelper = projectHelper;
    }

    [When(@"the estimator clicks on Create Project button")]
    public void WhenTheEstimatorClicksOnCreateProjectButton()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectHelper.NavigateToProjects();
      _projectsPage.ClickCreateProjectButton();
      _waitHelper.PowerNap();
      _projectsPage.WaitUntilCancelButtonIsVisible();
    }

    [Then(@"a pop up dialogue is displayed")]
    public void ThenAPopUpDialogueIsDisplayed()
    {
      Assert.True(_projectsPage.IsCreateProjectPopUpDisplayed());
    }

    [Then(@"Title of the pop up is ""(.*)""")]
    public void ThenTitleOfThePopUpIs(string p0)
    {
      Assert.Equal("Create Project", _projectsPage.GetCreateProjectPopUpTitle());
    }

    [When(@"clicks on cancel button on the pop up")]
    public void WhenClicksOnCancelButtonOnThePopUp()
    {
      _projectsPage.WaitUntilCreateProjectPopUpIsVisible();
      _projectsPage.WaitUntilCancelButtonIsVisible();
      _projectsPage.ClickCancelButton();
      _projectsPage.WaitUntilCreateProjectPopUpIsNotVisible();
    }

    [Then(@"a pop up dialogue is closed")]
    public void ThenAPopUpDialogueIsClosed()
    {
      Assert.True(_projectsPage.IsCreateProjectPopUpNotDisplayed());
    }
  }
}
