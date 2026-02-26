using hcui_e2e.Helpers.Estimates;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.DrawingSteps
{
  [Binding]
  public sealed class ContinueWithDrawingSteps
  {
    private WebDriverManager _webDriverManager;
    private EstimateHelper _estimateHelper;

    public ContinueWithDrawingSteps(WebDriverManager webDriverManager, EstimateHelper estimateHelper)
    {
      _webDriverManager = webDriverManager;
      _estimateHelper = estimateHelper;
    }

    [When(@"the estimator clicks on Continue with drawing button")]
    public void WhenTheEstimatorClicksOnContinueWithDrawingButton()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("estimate-landing-page");
      _estimateHelper.ClickAddDrawingsInEstimateLandingPage();
    }

    [Then(@"upload drawing page is displayed")]
    public void ThenUploadDrawingPageIsDisplayed()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("drawings");

      string URL = _webDriverManager.WebDriver.Url;
      Assert.Equal(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/drawings", URL);
    }
  }
}
