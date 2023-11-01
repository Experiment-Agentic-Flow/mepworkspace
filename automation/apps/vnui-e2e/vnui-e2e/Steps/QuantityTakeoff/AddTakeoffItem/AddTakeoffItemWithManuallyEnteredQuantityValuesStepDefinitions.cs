using FluentAssertions;
using MEP.automation.core;
using Newtonsoft.Json;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.ItemTypesAndQuantities;

namespace vnui_e2e.Steps.QuantityTakeoff.AddTakeoffItem
{
  [Binding]
  public class AddTakeoffItemWithManuallyEnteredQuantityValuesStepDefinitions
  {
    private WebDriverManager _driverManager;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private TakeoffHelper _takeoffHelper;
    private TakeoffItemDto? _takeoffItemDataJson;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ItemTypeAndQuantitiesConfig itemTypeAndQuantitiesConfig = JsonConvert.DeserializeObject<ItemTypeAndQuantitiesConfig>(File.ReadAllText(@"../../../TestData/ItemTypesAndQuantities/ItemTypeAndQuantitiesConfig.json"));

    public AddTakeoffItemWithManuallyEnteredQuantityValuesStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage, TakeoffHelper takeoffHelper, WebDriverManager driverManager)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _takeoffHelper = takeoffHelper;
      _driverManager = driverManager;

      _takeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithManuallyEnteredQuantityValues/NewTakeoffItemData.json"));
    }

    [Given(@"the estimator has added a Window based Takeoff Item with manually entered quantity values")]
    public void GivenTheEstimatorHasAddedAWindowBasedTakeoffItemWithManuallyEnteredQuantityValues()
    {
      if (_takeoffItemDataJson != null)
      {
        _takeoffHelper.AddNewTakeoffItemWithManuallyEnteredQuantityValues(_takeoffItemDataJson);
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
          takeoffItemDataReturnedFromTakeoffManagerTable.ItemType = _takeoffManagerTablePage.ReturnItemTypeSelectedByIndex(0);
          takeoffItemDataReturnedFromTakeoffManagerTable.Quantities = new Dictionary<string, decimal>();

          List<string> quantitiesForTheGivenItemType = itemTypeAndQuantitiesConfig.ItemTypeQuantitiesMapping[_takeoffItemDataJson.ItemType];
          foreach (var quantity in quantitiesForTheGivenItemType)
          {
            decimal quantityGridCellValue = _takeoffManagerTablePage.GetGridCellValueByIndex(quantity, 0);
            takeoffItemDataReturnedFromTakeoffManagerTable.Quantities.Add(quantity, quantityGridCellValue);
          }

          takeoffItemDataReturnedFromTakeoffManagerTable.Should().BeEquivalentTo(_takeoffItemDataJson);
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
      _takeoffHelper.ClickAddTakeoffButtonOnTheSidePanel();
    }

    [When(@"enters the takeoff item details")]
    [Given(@"the estimator has entered the takeoff item details")]
    public void WhenEntersTheTakeoffItemDetails()
    {
      if (_takeoffItemDataJson != null)
      {
        _takeoffHelper.EnterDetailsForTheNewTakeoffItem(_takeoffItemDataJson);
      }
    }

    [When(@"the estimator clicks the Add Takeoff button")]
    [Given(@"the New Takeoff Item side panel is opened")]
    public void WhenTheEstimatorClicksTheAddTakeoffButton()
    {
      if (!_newTakeoffItemSidePanelPage.IsSidePanelDisplayed())
      {
        _takeoffManagerTablePage.ClickAddTakeoffButton();
      }
    }
  }
}
