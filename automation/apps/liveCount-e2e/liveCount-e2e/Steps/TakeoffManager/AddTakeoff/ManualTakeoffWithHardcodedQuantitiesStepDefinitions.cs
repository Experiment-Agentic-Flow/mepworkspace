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

namespace liveCount_e2e.Steps.TakeoffManager.AddTakeoff
{
  [Binding]
  public class ManualTakeoffWithHardcodedQuantitiesStepDefinitions
  {
    public string TakeoffItemDescription = "VicoNext " + id;
    private static Guid id = Guid.NewGuid();
    private AddTakeoffItemSidePanelHelper _addTakeoffItemSidePanelHelper;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private LC_AssertHelper _assertHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private TakeoffManagerHelper _takeoffManagerHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffItemDto _windowBasedTakeoffItemDataJson;
    private ItemTypeQuantitiesMapping itemTypeAndQuantitiesConfig = JsonConvert.DeserializeObject<ItemTypeQuantitiesMapping>(File.ReadAllText(@"TestData/Mappings/ItemTypeQuantitiesMapping.json"));

    public ManualTakeoffWithHardcodedQuantitiesStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage,
      AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper,
      LC_AssertHelper assertHelper,
      CanvasSetupHelper canvasSetupHelper,
      TakeoffManagerHelper takeoffManagerHelper,
      AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
      _assertHelper = assertHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _takeoffManagerHelper = takeoffManagerHelper;
      _windowBasedTakeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/TakeoffManager/AddTakeoff/ManualTakeoffWithHardcodedQuantities/TakeoffItemData.json"));
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
    }

    [Given(@"created a new job, uploaded the drawing, set the scale, and navigated to the Quantity Takeoff page")]
    public void GivenCreatedANewJobUsingUploadedTheDrawingSetTheScaleAndNavigatedToTheQuantityTakeoffPage()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _takeoffManagerHelper.ClickQuantityTakeoffLink();
    }

    [Given(@"opened the Add Takeoff Item side panel, entered the Item Description, selected Window from the Item Type dropdown, and manually entered a value in the Count quantity field")]
    public void GivenOpenedTheAddTakeoffItemSidePanelEnteredTheItemDescriptionSelectedWindowFromTheItemTypeDropdownAndManuallyEnteredAValueInTheCountQuantityField()
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(TakeoffItemDescription);
      _addTakeoffItemSidePanelPage.SelectItemType(ItemType.Window);
      _addTakeoffItemSidePanelHelper.EnterValueIntoQuantityField(Quantity.count, 3);
    }

    [Given(@"performed a takeoff for a Window-based Item with manually entered quantity values")]
    [When(@"the estimator performs a takeoff for a Window-based Item with manually entered quantity values")]
    public void GivenPerformedATakeoffForAWindow_BasedItemWithManuallyEnteredQuantityValues()
    {
      // Create a new job, upload a drawing and set the scale
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");

      // Select the Quantity Takeoff link from the left hand navigation panel
      _takeoffManagerHelper.ClickQuantityTakeoffLink();

      // Add a new takeoff item with manually entered quantity values
      if (_windowBasedTakeoffItemDataJson != null)
      {
        _takeoffManagerHelper.AddTakeoffItemWithManualQuantities(_windowBasedTakeoffItemDataJson);
      }
    }

    [Then(@"the Takeoff Item should be added to the Takeoff Manager Table")]
    public void ThenTheTakeoffItemShouldBeAddedToTheTakeoffManagerTable()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      if (_windowBasedTakeoffItemDataJson != null)
      {
        TakeoffItemDto takeoffItemDataReturnedFromTakeoffManagerTable = new TakeoffItemDto();
        takeoffItemDataReturnedFromTakeoffManagerTable.Description = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(0);
        takeoffItemDataReturnedFromTakeoffManagerTable.ItemType = Enum.Parse<ItemType>(_takeoffManagerTablePage.ReturnItemTypeSelectedByIndex(0));
        takeoffItemDataReturnedFromTakeoffManagerTable.Quantities = new Dictionary<Quantity, decimal>();

        List<Quantity> quantitiesForTheGivenItemType = itemTypeAndQuantitiesConfig.ItemTypeToQuantities[_windowBasedTakeoffItemDataJson.ItemType];
        foreach (var quantity in quantitiesForTheGivenItemType)
        {
          string valueReturnedFromQtyCell = _takeoffManagerTablePage.GetGridCellValueByIndex(quantity.ToString(), 0);
          decimal quantityGridCellValue = Math.Round(decimal.Parse(valueReturnedFromQtyCell), 2);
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
