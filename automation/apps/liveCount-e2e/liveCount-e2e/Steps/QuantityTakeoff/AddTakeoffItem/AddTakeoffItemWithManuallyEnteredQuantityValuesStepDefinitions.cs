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
    private LC_AssertHelper _assertHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private QuantityTakeoffHelper _quantityTakeoffHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffItemDto _windowBasedTakeoffItemDataJson;
    private ItemTypeQuantitiesMapping itemTypeAndQuantitiesConfig = JsonConvert.DeserializeObject<ItemTypeQuantitiesMapping>(File.ReadAllText(@"TestData/Mappings/ItemTypeQuantitiesMapping.json"));

    public AddTakeoffItemWithManuallyEnteredQuantityValuesStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage,
      AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper,
      LC_AssertHelper assertHelper,
      CanvasSetupHelper canvasSetupHelper,
      QuantityTakeoffHelper quantityTakeoffHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
      _assertHelper = assertHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _quantityTakeoffHelper = quantityTakeoffHelper;
      _windowBasedTakeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/QuantityTakeoff/AddTakeoffItem/AddTakeoffItemWithManuallyEnteredQuantityValues/NewTakeoffItemData.json"));
    }

    [Given(@"created a new job, uploaded the drawing and the scale has been set")]
    public void GivenCreatedANewJobUsingUploadedTheDrawingAndTheScaleHasBeenSet()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
    }

    [Given(@"performed a takeoff for a Window-based Item with manually entered quantity values")]
    [When(@"the estimator performs a takeoff for a Window-based Item with manually entered quantity values")]
    public void GivenPerformedATakeoffForAWindow_BasedItemWithManuallyEnteredQuantityValues()
    {
      // Create a new job, upload a drawing and set the scale
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");

      // Select the Quantity Takeoff link from the left hand navigation panel
      _quantityTakeoffHelper.ClickQuantityTakeoffLink();

      // Add a new takeoff item with manually entered quantity values
      if (_windowBasedTakeoffItemDataJson != null)
      {
        _quantityTakeoffHelper.AddTakeoffItemWithManualQuantities(_windowBasedTakeoffItemDataJson);
      }
    }

    [Given(@"the estimator navigated to the Quantity Takeoff page")]
    public void GivenTheEstimatorNavigatedToTheQuantityTakeoffPage()
    {
      _quantityTakeoffHelper.ClickQuantityTakeoffLink();
    }

    [Then(@"the Takeoff Item should be added to the Takeoff Manager Table")]
    public void ThenTheTakeoffItemShouldBeAddedToTheTakeoffManagerTable()
    {
      if (_windowBasedTakeoffItemDataJson != null)
      {
        TakeoffItemDto takeoffItemDataReturnedFromTakeoffManagerTable = new TakeoffItemDto();
        takeoffItemDataReturnedFromTakeoffManagerTable.Description = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(0);
        takeoffItemDataReturnedFromTakeoffManagerTable.ItemType = Enum.Parse<ItemType>(_takeoffManagerTablePage.ReturnItemTypeSelectedByIndex(0));
        takeoffItemDataReturnedFromTakeoffManagerTable.Quantities = new Dictionary<Quantity, decimal>();

        List<Quantity> quantitiesForTheGivenItemType = itemTypeAndQuantitiesConfig.ItemTypeToQuantities[_windowBasedTakeoffItemDataJson.ItemType];
        foreach (var quantity in quantitiesForTheGivenItemType)
        {
          decimal quantityGridCellValue = _takeoffManagerTablePage.GetGridCellValueByIndex(quantity.ToString(), 0);
          takeoffItemDataReturnedFromTakeoffManagerTable.Quantities.Add(quantity, quantityGridCellValue);
        }

        Assert.Equal(_windowBasedTakeoffItemDataJson.Description, takeoffItemDataReturnedFromTakeoffManagerTable.Description);
        Assert.Equal(_windowBasedTakeoffItemDataJson.ItemType, takeoffItemDataReturnedFromTakeoffManagerTable.ItemType);
        _assertHelper.AssertTakeoffQuantitiesAreEqual(_windowBasedTakeoffItemDataJson.Quantities, takeoffItemDataReturnedFromTakeoffManagerTable.Quantities);
      }
    }

    [When(@"the estimator clicks the Add Takeoff button on the Takeoff Manager Table, enters the takeoff item details")]
    [Given(@"opened the Add Takeoff Item side panel, and entered the takeoff item details")]
    public void WhenTheEstimatorClicksTheAddTakeoffButtonOnTheTakeoffManagerTableEntersTheTakeoffItemDetails()
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      if (_windowBasedTakeoffItemDataJson != null)
      {
        _addTakeoffItemSidePanelHelper.EnterDetailsForTheNewTakeoffItem(_windowBasedTakeoffItemDataJson);
      }
    }
  }
}
