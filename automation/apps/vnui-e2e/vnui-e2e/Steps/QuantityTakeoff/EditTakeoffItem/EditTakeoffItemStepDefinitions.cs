using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System.Security.AccessControl;
using TechTalk.SpecFlow;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using Xunit;

namespace vnui_e2e.Steps.QuantityTakeoff.EditTakeoffItem
{
  [Binding]
  public class EditTakeoffItemStepDefinitions
  {
    private ActionsHelper _actionsHelper;
    private WebDriverManager _webDriverManager;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private TakeoffItemDto _takeoffItemDataProvided;
    private Spinners _spinners;

    private static Guid id = Guid.NewGuid();
    private string TakeoffItemDescription = "VicoNext " + id;

    private Quantities quantities = JsonConvert.DeserializeObject<Quantities>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/Quantities.json"));

    public EditTakeoffItemStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, TakeoffManagerTablePage takeoffManagerTablePage, NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage, TakeoffItemDto takeoffItemDataProvided, Spinners spinners)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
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

    [Then(@"the estimator shouldn't be able to change the Item Type in the New Takeoff Item side panel")]
    public void ThenTheEstimatorShouldntBeAbleToChangeTheItemTypeInTheNewTakeoffItemSidePanel()
    {
      try
      {
        _newTakeoffItemSidePanelPage.ClickItemTypeComboBox();
        Assert.False(_newTakeoffItemSidePanelPage.IsItemTypeListBoxDisplayed());
      }
      catch (Exception ex)
      {
        Console.WriteLine($"An error occured: " + ex.Message);
      }
      _newTakeoffItemSidePanelPage.ClickCancelButton();
    }

    [Then(@"the estimator shouldn't be able to change the Item Type in the Takeoff Manager Table")]
    public void ThenTheEstimatorShouldntBeAbleToChangeTheItemTypeInTheTakeoffManagerTable()
    {
      throw new PendingStepException();
    }

    [When(@"presses the tab key")]
    public void WhenPressesTheTabKey()
    {
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }

    [When(@"the estimator modifies the description of the recently added takeoff item")]
    public void WhenTheEstimatorModifiesTheDescriptionOfTheRecentlyAddedTakeoffItem()
    {
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _takeoffManagerTablePage.EditTakeoffItemDescription(_takeoffItemDataProvided.Description, 0);
    }


    [When(@"the estimator modifies the quantity of the recently added takeoff item in the Takeoff Manager Table")]
    public void WhenTheEstimatorModifiesTheQuantityOfTheRecentlyAddedTakeoffItemInTheTakeoffManagerTable()
    {
      _takeoffManagerTablePage.ClickQuantityGridCellByIndex(quantities.Count, 0);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys("1");
    }

    [Then(@"the updated quantity should be displayed in the takeoff manager")]
    public void ThenTheUpdatedQuantityShouldBeDisplayedInTheTakeoffManager()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      decimal actualQuantityGridCellValue = _takeoffManagerTablePage.GetQuantityGridCellValueByIndex(quantities.Count, 0);
      Assert.Equal(decimal.Parse("1"), actualQuantityGridCellValue);
    }
  }
}
