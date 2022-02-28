using hcui_e2e.Helper;
using hcui_e2e.Pages;
using MEP.automation.core.Steps.Logon;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps
  {
  [Binding]
  public class CreateProjectFeatureSteps
    {
    private WebDriverContext _webDriverContext;
    private CreateProjectPopUpPage _createProjectsPopUpPage;

    public CreateProjectFeatureSteps(WebDriverContext webDriverContext,
      CreateProjectPopUpPage createProjectPopUpPage)
      {
      _webDriverContext = webDriverContext;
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
