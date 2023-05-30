using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow;

namespace vnui_e2e.Steps.TakeoffManager.EditTakeoffItem
{
  [Binding]
  public class EditTakeoffItemDescriptionStepDefinitions
  {
    private ActionsHelper _actionsHelper;
    private WebDriverManager _webDriverManager;

    public EditTakeoffItemDescriptionStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
    }

    [Given(@"the estimator is on the graphical takeoff page")]
    public void GivenTheEstimatorIsOnTheGraphicalTakeoffPage()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/graphical-takeoff")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/graphical-takeoff");
      }
    }

    [Then(@"the updated description should be displayed in the takeoff manager")]
    public void ThenTheUpdatedDescriptionShouldBeDisplayedInTheTakeoffManager()
    {
      throw new PendingStepException();
    }

    [When(@"presses the tab key")]
    public void WhenPressesTheTabKey()
    {
      throw new PendingStepException();
    }

    [When(@"the estimator updates the description of a takeoff item")]
    public void WhenTheEstimatorUpdatesTheDescriptionOfATakeoffItem()
    {
      throw new PendingStepException();
    }
  }
}
