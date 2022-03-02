using hcui_e2e.Pages;
using MEP.automation.core.Configuration;
using MEP.automation.core;
using MEP.automation.project.Helper;
using Shouldly;
using TechTalk.SpecFlow;
using Xunit;
using MEP.automation.core.Helper;

[assembly: CollectionBehavior(MaxParallelThreads = 2)]

namespace hcui_e2e.Steps.Login
{
  [Binding]
  public class LoginFeatureSteps
  {
    private WebDriverManager _webDriverContext;
    private ProjectHelper _projectHelper;
    private UserSettingsPage _userSettingsPage;

    public LoginFeatureSteps(WebDriverManager webDriverContext,
      UserSettingsPage userSettingsPageContext,
      ProjectHelper projectHelper)
    {
      _webDriverContext = webDriverContext;
      _userSettingsPage = userSettingsPageContext;
      _projectHelper = projectHelper;
    }

    [Given(@"the user for (.*) has logged in")]
    public void GivenIHaveJustLoggedInAsUser(string regionIndustry)
    {
      _webDriverContext.SwitchWebDriver(regionIndustry);
    }

    [Then(@"the user is presented with the projects list page")]
    public void ThenIAmTakenToTheProjectsPage()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverContext);
      waitHelper.WaitUntilUrlContains("projects", 300);

      string URL = _projectHelper.GetUrl();
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
    }

    [Given(@"the projects list page has loaded")]
    public void GivenTheProjectsListPageHasLoaded()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverContext);
      waitHelper.WaitUntilUrlContains("projects", 300);
    }

    [When(@"the user for (.*) selects to signout")]
    public void WhenTheUserSelectsToSignout(string regionIndustry)
    {
      _userSettingsPage.ClickUserSettings();
      _userSettingsPage.ClickSignOutButton();
    }

    [When(@"then cancels the signout process")]
    public void ThenCancelsTheSignoutProcess()
    {
      _userSettingsPage.ClickCancelSignOutButton();
    }

    [Then(@"the user remains on projects list page")]
    public void ThenIRemainInProjectsPage()
    {
      string URL = _projectHelper.GetUrl();
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
    }
  }
}
