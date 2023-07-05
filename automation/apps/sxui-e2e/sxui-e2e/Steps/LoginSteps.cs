using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class LoginFeatureSteps
  {
    private ProjectHelper _projectHelper;
    private WebDriverManager _webDriverManager;

    public LoginFeatureSteps(WebDriverManager webDriverManager, ProjectHelper projectHelper)
    {
      _webDriverManager = webDriverManager;
      _projectHelper = projectHelper;
    }

    [Given(@"the (.*) has logged in")]
    public void GivenTheUserJustLoggedIn(string user)
    {
      _webDriverManager.SwitchWebDriver(user);
    }

    [Then(@"the user is presented with the projects list page")]
    public void ThenTheUserIsPresentedWithTheProjectsListPage()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("projects");

      string URL = _projectHelper.GetUrl();
      Assert.Equal(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects", URL);
    }
  }
}
