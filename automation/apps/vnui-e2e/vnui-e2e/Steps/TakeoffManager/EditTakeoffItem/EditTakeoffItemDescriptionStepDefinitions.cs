using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using TechTalk.SpecFlow;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using Xunit;

namespace vnui_e2e.Steps.TakeoffManager.EditTakeoffItem
{
  [Binding]
  public class EditTakeoffItemDescriptionStepDefinitions
  {
    private ActionsHelper _actionsHelper;
    private WebDriverManager _webDriverManager;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffItemDto _takeoffItemDataProvided;
    private Spinners _spinners;

    private static Guid id = Guid.NewGuid();
    public string TakeoffItemDescription = "VicoNext " + id;

    public EditTakeoffItemDescriptionStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, TakeoffManagerTablePage takeoffManagerTablePage, TakeoffItemDto takeoffItemDataProvided, Spinners spinners)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _spinners = spinners;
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
      Assert.Equal(_takeoffItemDataProvided.Description, _takeoffManagerTablePage.ReturnItemDescriptionWhenthatTakeoffItemRowIsInEditMode());
    }

    [When(@"presses the tab key")]
    public void WhenPressesTheTabKey()
    {
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }

    [When(@"the estimator modifies the description of a takeoff item")]
    public void WhenTheEstimatorModifiesTheDescriptionOfATakeoffItem()
    {
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _takeoffManagerTablePage.EditTakeoffItemDescription(_takeoffItemDataProvided.Description, 0);
    }
  }
}
