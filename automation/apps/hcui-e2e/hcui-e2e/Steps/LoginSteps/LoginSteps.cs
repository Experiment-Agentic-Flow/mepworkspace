using MEP.automation.core.Configuration;
using MEP.automation.core;
using MEP.automation.project.Helper;
using Shouldly;
using TechTalk.SpecFlow;
using Xunit;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using hcui_e2e.Pages.UserSettings;

[assembly: CollectionBehavior(MaxParallelThreads = 1)]
namespace hcui_e2e.Steps.LoginSteps
{
  [Binding]
  public class LoginFeatureSteps
  {
    private WebDriverManager _webDriverManager;
    private ProjectHelper _projectHelper;
    private UserSettingsPage _userSettingsPage;

    public LoginFeatureSteps(WebDriverManager webDriverManager,
      UserSettingsPage userSettingsPageManager,
      ProjectHelper projectHelper)
    {
      _webDriverManager = webDriverManager;
      _userSettingsPage = userSettingsPageManager;
      _projectHelper = projectHelper;
    }

    [Given(@"the estimator for (.*) has logged in")]
    public void GivenTheEstimatorJustLoggedIn(string regionIndustry)
    {
      _webDriverManager.SwitchWebDriver(regionIndustry);
    }

    [Then(@"the estimator is presented with the projects list page")]
    public void ThenTheEstimatorIsTakenToTheProjectsPage()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);

      string URL = _projectHelper.GetUrl();
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
    }

    [Given(@"the projects list page has loaded")]
    public void GivenTheProjectsListPageHasLoaded()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
    }

    [When(@"the estimator for (.*) selects to signout")]
    public void WhenTheEstimatorSelectsToSignout(string regionIndustry)
    {
      _userSettingsPage.ClickUserSettings();
      _userSettingsPage.ClickSignOutButton();
    }

    [When(@"then cancels the signout process")]
    public void ThenCancelsTheSignoutProcess()
    {
      _userSettingsPage.ClickCancelSignOutButton();
    }

    [Then(@"the estimator remains on projects list page")]
    public void ThenTheEstimatorRemainsInProjectsPage()
    {
      string URL = _projectHelper.GetUrl();
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
    }
  }
}
