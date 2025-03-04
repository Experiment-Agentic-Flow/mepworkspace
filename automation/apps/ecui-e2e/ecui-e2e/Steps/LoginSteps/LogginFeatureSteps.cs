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
    private ProjectHelper _projectHelper;

    public LogginFeatureSteps(WebDriverManager webDriverManager, ProjectHelper projectHelper)
    {
      _webDriverManager = webDriverManager;
      _projectHelper = projectHelper;
    }

    [Given(@"the estimator for (.*) has logged in")]
    public void GivenTheEstimatorForHasLoggedIn(string regionIndustry)
    {
      _webDriverManager.SwitchWebDriver(regionIndustry);
    }

    [Then(@"the estimator is presented with the estimates page")]
    public void ThenTheEstimatorIsPresentedWithTheAllEstimatesPage()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("estimates");

      string URL = _projectHelper.GetUrl();
      Assert.Equal(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates", URL);
    }
  }
}
