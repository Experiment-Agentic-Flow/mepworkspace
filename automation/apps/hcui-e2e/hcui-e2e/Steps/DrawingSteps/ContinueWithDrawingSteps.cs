using hcui_e2e.Pages.TakeoffOptions;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using Shouldly;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.DrawingSteps
{
  [Binding]
  public sealed class ContinueWithDrawingSteps
  {
    // For additional details on SpecFlow step definitions see https://go.specflow.org/doc-stepdef

    private WebDriverManager _webDriverManager;
    private TakeoffOptionsPage _takeoffOptionsPage;

    public ContinueWithDrawingSteps(WebDriverManager webDriverManager, TakeoffOptionsPage takeoffOptionsPage)
    {
      _webDriverManager = webDriverManager;
      _takeoffOptionsPage = takeoffOptionsPage;
    }

    [When(@"the estimator clicks on Continue with drawing button")]
    public void WhenTheEstimatorClicksOnContinueWithDrawingButton()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("takeoff-options", Times.MINUTE);

      _takeoffOptionsPage.ClickContinueWithDrawingButton();
    }

    [Then(@"upload drawing page is displayed")]
    public void ThenUploadDrawingPageIsDisplayed()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);

      string URL = _webDriverManager.WebDriver.Url;
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/drawings");
    }

  }
}
