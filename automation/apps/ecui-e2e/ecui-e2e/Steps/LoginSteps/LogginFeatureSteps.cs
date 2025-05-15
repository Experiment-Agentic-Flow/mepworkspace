using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.LoginSteps
{
  [Binding]
  public class LogginFeatureSteps
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private NavigationHelper _navigationHelper;
    public LogginFeatureSteps(WebDriverManager webDriverManager, ProjectHelper projectHelper, WaitHelper wait, NavigationHelper navigationHelper)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = wait;
      _navigationHelper = navigationHelper;
    }

    [Given(@"the estimator for (.*) has logged in")]
    public void GivenTheEstimatorForHasLoggedIn(string regionIndustry)
    {
      _webDriverManager.SwitchWebDriver(regionIndustry);
    }

    [Then(@"the estimator is presented with the estimates page")]
    public void ThenTheEstimatorIsPresentedWithTheAllEstimatesPage()
    {
      _waitHelper.WaitUntilUrlContains("estimates");

      string URL = _navigationHelper.GetCurrentUrl();
      Assert.Equal(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates", URL);
    }
  }
}
