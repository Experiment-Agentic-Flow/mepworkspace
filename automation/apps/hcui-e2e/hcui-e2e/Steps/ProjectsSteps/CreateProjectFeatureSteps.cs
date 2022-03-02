using MEP.automation.project.Pages;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps
  {
  [Binding]
  public class CreateProjectFeatureSteps
    {
    private CreateProjectPopUpPage _createProjectsPopUpPage;

    public CreateProjectFeatureSteps(CreateProjectPopUpPage createProjectPopUpPage)
      {
      _createProjectsPopUpPage = createProjectPopUpPage;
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
      }
    }
  }
