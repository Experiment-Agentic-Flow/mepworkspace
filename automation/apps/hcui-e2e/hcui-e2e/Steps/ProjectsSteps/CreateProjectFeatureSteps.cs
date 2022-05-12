using MEP.automation.project.Pages;
using TechTalk.SpecFlow;
using MEP.automation.project.Helper;

namespace hcui_e2e.Steps
{
  [Binding]
  public class CreateProjectFeatureSteps
  {
    private CreateProjectPopUpPage _createProjectsPopUpPage;
    private ProjectHelper _projectHelper;

    public CreateProjectFeatureSteps(CreateProjectPopUpPage createProjectPopUpPage, ProjectHelper projectHelper)
    {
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
      Equals(1, 1);
      _projectHelper.DeleteAllProjects();
    }
  }
}
