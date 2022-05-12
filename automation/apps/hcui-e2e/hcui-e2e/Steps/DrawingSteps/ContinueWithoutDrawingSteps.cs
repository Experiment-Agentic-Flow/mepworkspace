using hcui_e2e.Pages.TakeoffOptions;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using MEP.automation.core.Values;
using MEP.automation.project.Helper;
using Shouldly;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ContinueWithoutDrawing
{
  [Binding]
  public class ContinueWithoutDrawingStep
  {
    private TakeoffOptionsPage _takeoffOptionsPage;
    private WebDriverManager _webDriverManager;
    private ProjectHelper _projectHelper;

    public ContinueWithoutDrawingStep(WebDriverManager webDriverManager, TakeoffOptionsPage takeoffOptionsPage, ProjectHelper projectHelper)
    {
      _takeoffOptionsPage = takeoffOptionsPage;
      _webDriverManager = webDriverManager;
      _projectHelper = projectHelper;
    }

    [When(@"the user clicks on Continue without drawing button")]
    public void WhenTheUserClicksOnContinueWithoutDrawingButton()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("takeoff-options", Times.MINUTE);

      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    [Then(@"the fullscreen takeoff page is displayed")]
    public void ThenTheFullscreenTakeoffPageIsDisplayed()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("audit-trail", Times.MINUTE);

      string URL = _webDriverManager.WebDriver.Url;
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimate-takeoff/audit-trail");
      _projectHelper.DeleteAllProjects();
    }
  }
}
