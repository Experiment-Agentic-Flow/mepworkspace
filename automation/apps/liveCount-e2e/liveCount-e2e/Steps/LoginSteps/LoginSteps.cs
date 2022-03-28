using liveCount_e2e.Helper;
using liveCount_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.company.Helper;
using MEP.automation.core.Helper;
using Shouldly;
using TechTalk.SpecFlow;
using Xunit;


[assembly: CollectionBehavior(MaxParallelThreads = 2)]

namespace liveCount_e2e.Steps.Login
{
  [Binding]
  public class LoginFeatureSteps
  {
    private WebDriverManager _webDriverManager;
    private JobsHelper _jobsHelper;
    private HeaderPage _headerPage;
    private CompanyHelper _companyHelper;

    public LoginFeatureSteps
      (
      WebDriverManager webDriverManager,
      CompanyHelper companyHelper,
      HeaderPage headerPage,
      JobsHelper jobsHelper
      )
    {
      _webDriverManager = webDriverManager;
      _companyHelper = companyHelper;
      _jobsHelper = jobsHelper;
      _headerPage = headerPage;
    }

    [Given(@"the user for (.*) has logged in")]
    public void GivenIHaveJustLoggedInAsUser(string regionIndustry)
    {
      _webDriverManager.SwitchWebDriver(regionIndustry);
    }

    [Then(@"the user is presented with the jobs list page")]
    public void ThenIAmTakenToTheJobsPage()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("jobs", 300);

      string URL = _jobsHelper.GetUrl();
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
    }

    [Given(@"the jobs list page has loaded")]
    public void GivenTheJobsListPageHasLoaded()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("jobs", 60);
    }

    [When(@"the user for (.*) selects to signout")]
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

    [Then(@"the user remains on jobs list page")]
    public void ThenTheUserRemainOnJobsListPage()
    {
      string URL = _jobsHelper.GetUrl();
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/jobs");
    }

    [When(@"the user completes the signout process")]
    public void WhenTheUserCompletesTheSignoutProcess()
    {
      _headerPage.ClickConfirmSignOutButton();
    }

    [Then(@"the user is presented with the TID login page")]
    public void ThenTheUserIsPresentedWithTheTIDLoginPage()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("id.trimble", 60);
    }

  }
}
