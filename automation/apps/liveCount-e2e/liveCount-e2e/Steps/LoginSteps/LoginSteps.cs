using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.LoginSteps
{
  [Binding]
  public class LoginFeatureSteps
  {
    private WebDriverManager _webDriverManager;
    private ScenarioContext _scenarioContext;
    private JobsHelper _jobsHelper;
    private HeaderPage _headerPage;

    public LoginFeatureSteps
      (
      WebDriverManager webDriverManager,
      ScenarioContext scenarioContext,
      HeaderPage headerPage,
      JobsHelper jobsHelper
      )
    {
      _webDriverManager = webDriverManager;
      _scenarioContext = scenarioContext;
      _jobsHelper = jobsHelper;
      _headerPage = headerPage;
    }

    [Given(@"the estimator for (.*) has logged in")]
    public void GivenIHaveJustLoggedInAsUser(string regionIndustry)
    {
      if (_scenarioContext.TryGetValue("LiveCountWebDriverManager", out LiveCountWebDriverManager liveCountManager))
      {
        // Use the LiveCountWebDriverManager which has the SwitchWebDriver override
        liveCountManager.SwitchWebDriver(regionIndustry);
      }
      else
      {
        // Fallback to base manager (shouldn't happen in normal flow)
        _webDriverManager.SwitchWebDriver(regionIndustry);
      }
    }

    [Then(@"the estimator is presented with the jobs list page")]
    public void ThenIAmTakenToTheJobsPage()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("jobs", Times.MINUTE);

      string URL = _jobsHelper.GetUrl();
      Assert.Equal(URL, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
    }

    [Given(@"the jobs list page has loaded")]
    public void GivenTheJobsListPageHasLoaded()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("jobs", Times.MINUTE);
    }

    [When(@"the estimator for (.*) selects to signout")]
    public void WhenTheUserSelectsToSignout(string regionIndustry)
    {
      _headerPage.ClickUserProfile();
      _headerPage.ClickSignOutButton();
    }

    [When(@"then cancels the signout process")]
    public void ThenCancelsTheSignoutProcess()
    {
      _headerPage.ClickCancelSignOutButton();
    }

    [Then(@"the estimator remains on jobs list page")]
    public void ThenTheUserRemainOnJobsListPage()
    {
      string URL = _jobsHelper.GetUrl();
      Assert.Equal(URL, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
    }

    [When(@"the estimator completes the signout process")]
    public void WhenTheUserCompletesTheSignoutProcess()
    {
      _headerPage.ClickConfirmSignOutButton();
    }

    [Then(@"the estimator is presented with the TID login page")]
    public void ThenTheUserIsPresentedWithTheTIDLoginPage()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("id.trimble", Times.MINUTE);
    }

  }
}
