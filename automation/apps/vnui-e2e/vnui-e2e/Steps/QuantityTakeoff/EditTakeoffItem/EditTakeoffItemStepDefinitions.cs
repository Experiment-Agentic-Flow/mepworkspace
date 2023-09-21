using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using OpenQA.Selenium;
using TechTalk.SpecFlow;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.DescriptionAndTypeDataTestFieldNames;
using vnui_e2e.TestData.ItemTypesAndQuantities;
using Xunit;

namespace vnui_e2e.Steps.QuantityTakeoff.EditTakeoffItem
{
  [Binding]
  public class EditTakeoffItemStepDefinitions
  {
    private static Guid id = Guid.NewGuid();
    private ActionsHelper _actionsHelper;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private Spinners _spinners;
    private TakeoffItemDto _takeoffItemDataProvided;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WebDriverManager _webDriverManager;
    private DescriptionAndItemTypeDataTestFieldNames descriptionAndItemTypeDataTestFieldNames = JsonConvert.DeserializeObject<DescriptionAndItemTypeDataTestFieldNames>(File.ReadAllText(@"../../../TestData/DescriptionAndTypeDataTestFieldNames/DescriptionAndItemTypeDataTestFieldNames.json"));
    private Quantities quantities = JsonConvert.DeserializeObject<Quantities>(File.ReadAllText(@"../../../TestData/ItemTypesAndQuantities/Quantities.json"));
    private string TakeoffItemDescription = "VicoNext " + id;

    public EditTakeoffItemStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, TakeoffManagerTablePage takeoffManagerTablePage, NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage, TakeoffItemDto takeoffItemDataProvided, Spinners spinners)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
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
      Assert.False(_takeoffManagerTablePage.IsTextInputGridCellEnabled(quantities.Count, 0));
    }

    [Then(@"the entered value should be displayed in the takeoff manager")]
    public void ThenTheEnteredValueShouldBeDisplayedInTheTakeoffManager()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      decimal actualQuantityGridCellValue = _takeoffManagerTablePage.GetGridCellValueByIndex(quantities.Count, 0);
      Assert.Equal(decimal.Parse("1"), actualQuantityGridCellValue);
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
      // The text input is not visible in the DOM when the cell is not in edit mode,
      // so we need to put the cell in edit mode first, only then we can check if the text input is enabled or not.
      // We can do this by clicking on the cell.
      // But unfortunately, the cell is not clickable when the cell is not in edit mode.
      // So we need to click the Item Description cell first and then shift the focus to the next cell using the Tab key.

      _takeoffManagerTablePage.ClickTakeoffItemDescriptionCellByIndex(0);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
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
      _takeoffManagerTablePage.ClickGridCellByIndex(quantities.Width, 0);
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
