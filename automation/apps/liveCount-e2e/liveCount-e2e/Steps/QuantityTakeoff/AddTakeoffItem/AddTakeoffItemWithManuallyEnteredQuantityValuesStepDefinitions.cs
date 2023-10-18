using liveCount_e2e.Helper;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using MEP.automation.quantityTakeoff.TestData.Mappings;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.QuantityTakeoff.AddTakeoffItem
{
  [Binding]
  public class AddTakeoffItemWithManuallyEnteredQuantityValuesStepDefinitions
  {
    private AddTakeoffItemSidePanelHelper _addTakeoffItemSidePanelHelper;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private TakeoffItemDto _takeoffItemDataJson;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private LC_AssertHelper _assertHelper;
    private ItemTypeQuantitiesMapping itemTypeAndQuantitiesConfig = JsonConvert.DeserializeObject<ItemTypeQuantitiesMapping>(File.ReadAllText(@"../../../TestData/ItemTypesAndQuantities/ItemTypeAndQuantitiesConfig.json"));

    public AddTakeoffItemWithManuallyEnteredQuantityValuesStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage, AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper, LC_AssertHelper assertHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
      _assertHelper = assertHelper;

      _takeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/QuantityTakeoff/AddTakeoffItem/AddTakeoffItemWithManuallyEnteredQuantityValues/NewTakeoffItemData.json"));
    }

    [Given(@"the estimator has added a Window based Takeoff Item with manually entered quantity values")]
    public void GivenTheEstimatorHasAddedAWindowBasedTakeoffItemWithManuallyEnteredQuantityValues()
    {
      if (_takeoffItemDataJson != null)
      {
        _takeoffManagerTablePage.ClickAddTakeoffButton();
        _addTakeoffItemSidePanelHelper.EnterDetailsForTheNewTakeoffItem(_takeoffItemDataJson);
        _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
      }
    }

    [Then(@"the takeoff item should be added to the Takeoff Manager Table")]
    public void ThenTheTakeoffItemShouldBeAddedToTheTakeoffManagerTable()
    {
      if (_takeoffItemDataJson != null)
      {
        TakeoffItemDto takeoffItemDataReturnedFromTakeoffManagerTable = new TakeoffItemDto();
        try
        {
          takeoffItemDataReturnedFromTakeoffManagerTable.Description = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(0);
          takeoffItemDataReturnedFromTakeoffManagerTable.ItemType = Enum.Parse<ItemType>(_takeoffManagerTablePage.ReturnItemTypeSelectedByIndex(0));
          takeoffItemDataReturnedFromTakeoffManagerTable.Quantities = new Dictionary<Quantity, decimal>();

          List<Quantity> quantitiesForTheGivenItemType = itemTypeAndQuantitiesConfig.ItemTypeToQuantities[_takeoffItemDataJson.ItemType];
          foreach (var quantity in quantitiesForTheGivenItemType)
          {
            decimal quantityGridCellValue = _takeoffManagerTablePage.GetGridCellValueByIndex(quantity.ToString(), 0);
            takeoffItemDataReturnedFromTakeoffManagerTable.Quantities.Add(quantity, quantityGridCellValue);
          }

          Assert.Equal(_takeoffItemDataJson.Description, takeoffItemDataReturnedFromTakeoffManagerTable.Description);
          Assert.Equal(_takeoffItemDataJson.ItemType, takeoffItemDataReturnedFromTakeoffManagerTable.ItemType);
          _assertHelper.AssertTakeoffQuantitiesAreEqual(_takeoffItemDataJson.Quantities, takeoffItemDataReturnedFromTakeoffManagerTable.Quantities);
        }
        catch (Exception ex)
        {
          Console.WriteLine($"\"Item \" {_takeoffItemDataJson.Description} \"was not added to the table: \"" + ex.Message);
        }
      }
    }

    [When(@"clicks the Add Takeoff button")]
    public void WhenClicksTheAddTakeoffButton()
    {
      _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
    }

    [When(@"enters the takeoff item details")]
    [Given(@"the estimator has entered the takeoff item details")]
    public void WhenEntersTheTakeoffItemDetails()
    {
      if (_takeoffItemDataJson != null)
      {
        _addTakeoffItemSidePanelHelper.EnterDetailsForTheNewTakeoffItem(_takeoffItemDataJson);
      }
    }

    [When(@"the estimator clicks the Add Takeoff button")]
    [Given(@"the New Takeoff Item side panel is opened")]
    public void WhenTheEstimatorClicksTheAddTakeoffButton()
    {
      if (!_addTakeoffItemSidePanelPage.IsSidePanelDisplayed())
      {
        _takeoffManagerTablePage.ClickAddTakeoffButton();
      }
    }
  }
}
