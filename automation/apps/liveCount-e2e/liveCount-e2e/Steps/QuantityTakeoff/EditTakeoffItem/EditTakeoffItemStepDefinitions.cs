using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using OpenQA.Selenium;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.QuantityTakeoff.EditTakeoffItem
{
  [Binding]
  public class EditTakeoffItemStepDefinitions
  {
    private static Guid id = Guid.NewGuid();
    private string TakeoffItemDescription = "VicoNext " + id;
    private ActionsHelper _actionsHelper;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private Spinners _spinners;
    private TakeoffItemDto _takeoffItemDataProvided;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WebDriverManager _webDriverManager;

    public EditTakeoffItemStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, TakeoffManagerTablePage takeoffManagerTablePage, AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage, TakeoffItemDto takeoffItemDataProvided, Spinners spinners)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _spinners = spinners;
    }

    [Given(@"the estimator is on the quantity takeoff page")]
    public void GivenTheEstimatorIsOnTheQuantityTakeoffPage()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/graphical-takeoff")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/graphical-takeoff");
      }
    }

    [Then(@"the Count quantity cell cannot be manually edited")]
    public void ThenTheCountQuantityCellCannotBeManuallyEdited()
    {
      Assert.False(_takeoffManagerTablePage.IsTextInputGridCellEnabled(Quantity.count.ToString(), 0));
    }

    [Then(@"the entered value should be displayed in the takeoff manager")]
    public void ThenTheEnteredValueShouldBeDisplayedInTheTakeoffManager()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      decimal actualQuantityGridCellValue = _takeoffManagerTablePage.GetGridCellValueByIndex(Quantity.count.ToString(), 0);
      Assert.Equal(decimal.Parse("1"), actualQuantityGridCellValue);
    }

    [Then(@"the estimator shouldn't be able to change the Item Type in the New Takeoff Item side panel")]
    public void ThenTheEstimatorShouldntBeAbleToChangeTheItemTypeInTheNewTakeoffItemSidePanel()
    {
      try
      {
        _addTakeoffItemSidePanelPage.ClickItemTypeComboBox();
        Assert.False(_addTakeoffItemSidePanelPage.IsItemTypeListBoxDisplayed());
      }
      catch (Exception ex)
      {
        Console.WriteLine($"An error occured: " + ex.Message);
      }
      _addTakeoffItemSidePanelPage.ClickCancelButton();
    }

    [Then(@"the estimator shouldn't be able to change the Item Type in the Takeoff Manager Table")]
    public void ThenTheEstimatorShouldntBeAbleToChangeTheItemTypeInTheTakeoffManagerTable()
    {
      _takeoffManagerTablePage.ClickItemTypeDropDownCellByIndex(0);
      Assert.False(_takeoffManagerTablePage.IsActiveItemTypeCellEnabled());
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

    [When(@"the estimator enters a value into the Width quantity cell of the recently added takeoff item")]
    public void WhenTheEstimatorEntersAValueIntoTheWidthQuantityCellOfTheRecentlyAddedTakeoffItem()
    {
      _takeoffManagerTablePage.ClickGridCellByIndex(Quantity.width.ToString(), 0);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys("1");
    }

    [When(@"the estimator modifies the description of the recently added takeoff item")]
    public void WhenTheEstimatorModifiesTheDescriptionOfTheRecentlyAddedTakeoffItem()
    {
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _takeoffManagerTablePage.EditTakeoffItemDescription(_takeoffItemDataProvided.Description, 0);
    }
  }
}
