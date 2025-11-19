using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Pages.TakeoffOptions;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.DrawingSteps
{
  [Binding]
  public class ContinueWithoutDrawingStep
  {
    private TakeoffOptionsPage _takeoffOptionsPage;
    private WebDriverManager _webDriverManager;
    private ProjectHelper _projectHelper;
    private EstimateHelper _estimateHelper;

    public ContinueWithoutDrawingStep(WebDriverManager webDriverManager, TakeoffOptionsPage takeoffOptionsPage, ProjectHelper projectHelper, EstimateHelper estimateHelper)
    {
      _takeoffOptionsPage = takeoffOptionsPage;
      _webDriverManager = webDriverManager;
      _projectHelper = projectHelper;
      _estimateHelper = estimateHelper;
    }

    [When(@"the estimator selects an option to continue without drawing")]
    public void WhenTheEstimatorSelectsAnOptionToContinueWithoutDrawing()
    {
      _estimateHelper.ClickPerformTakeoffInEstimateLandingPage();
    }

    [Then(@"the fullscreen takeoff page is displayed")]
    public void ThenTheFullscreenTakeoffPageIsDisplayed()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("estimate-takeoff");

      string URL = _webDriverManager.WebDriver.Url;
      Assert.Equal(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimate-takeoff", URL);
      _projectHelper.DeleteAllProjects();
    }
  }
}
