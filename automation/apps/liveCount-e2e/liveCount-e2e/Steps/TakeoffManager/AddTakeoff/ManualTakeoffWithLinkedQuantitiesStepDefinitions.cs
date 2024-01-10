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
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using Xunit;

namespace liveCount_e2e.Steps.TakeoffManager.AddTakeoff
{
  [Binding]
  public class ManualTakeoffWithLinkedQuantitiesStepDefinitions
  {
    public string TakeoffItemDescription = "VicoNext " + id;
    private static Guid id = Guid.NewGuid();
    private readonly bool _isMetric;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private LC_AssertHelper _assertHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private ItemTypeQuantitiesMapping _itemTypeQuantitiesMapping = JsonConvert.DeserializeObject<ItemTypeQuantitiesMapping>(File.ReadAllText(@"TestData/Mappings/ItemTypeQuantitiesMapping.json"));
    private TakeoffItemDto _takeoffItemDataProvided;
    private TakeoffManagerHelper _takeoffManagerHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private QuantitiesDerivedFromAnnotations quantitiesDerivedFromAnnotations = JsonConvert.DeserializeObject<QuantitiesDerivedFromAnnotations>(File.ReadAllText(@"../../../TestData/TakeoffManager/AddTakeoff/ManualTakeoffWithLinkedQuantities/QuantitiesDerivedFromAnnotations.json"));
    private AddTakeoffItemSidePanelHelper _addTakeoffItemSidePanelHelper;

    public ManualTakeoffWithLinkedQuantitiesStepDefinitions(
      AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage,
      TakeoffItemDto takeoffItemDataProvided,
      TakeoffManagerTablePage takeoffManagerTablePage,
      TakeoffManagerHelper takeoffManagerHelper,
      LC_AssertHelper assertHelper,
      CanvasSetupHelper canvasSetupHelper,
      ScenarioContext scenarioContext,
      AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper)
    {
      this._addTakeoffItemSidePanelPage = _addTakeoffItemSidePanelPage;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffManagerHelper = takeoffManagerHelper;
      _assertHelper = assertHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _isMetric = scenarioContext.IsMetric();
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
    }

    [When(@"the estimator opens the Add Takeoff Item side panel, enters the Item Description, selects Window from the Item Type dropdown, and links the Count quantity to an annotation")]
    [Given(@"opened the Add Takeoff Item side panel, entered the Item Description, selected Window from the Item Type dropdown, and linked the Count quantity to an annotation")]
    public void GivenOpenedTheAddTakeoffItemSidePanelEnteredTheItemDescriptionSelectedWindowFromTheItemTypeDropdownAndLinkedTheCountQuantityToAnAnnotation()
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(TakeoffItemDescription);
      _addTakeoffItemSidePanelPage.SelectItemType(ItemType.Window);
      _takeoffManagerHelper.LinkQuantityToAnnotationOnCanvas(Quantity.count);
    }

    [Given(@"opened the Add Takeoff Item side panel, entered the Item Description, selected Window from the Item Type dropdown, and manually entered a value in the Count quantity field")]
    public void GivenOpenedTheAddTakeoffItemSidePanelEnteredTheItemDescriptionSelectedWindowFromTheItemTypeDropdownAndManuallyEnteredAValueInTheCountQuantityField()
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(TakeoffItemDescription);
      _addTakeoffItemSidePanelPage.SelectItemType(ItemType.Window);
      _addTakeoffItemSidePanelHelper.EnterValueIntoQuantityField(Quantity.count, 3);
    }

    [When(@"the estimator links the Count quantity to an annotation")]
    public void WhenTheEstimatorLinksTheCountQuantityToAnAnnotation()
    {
      _takeoffManagerHelper.LinkQuantityToAnnotationOnCanvas(Quantity.count);
    }

    [Then(@"the new Takeoff Item should be added to the Takeoff Manager Table")]
    public void ThenTheNewTakeoffItemShouldBeAddedToTheTakeoffManagerTable()
    {
      TakeoffItemDto takeoffItemDataReturnedFromTakeoffManagerTable = new TakeoffItemDto();

      takeoffItemDataReturnedFromTakeoffManagerTable.Description = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(0);
      takeoffItemDataReturnedFromTakeoffManagerTable.ItemType = Enum.Parse<ItemType>(_takeoffManagerTablePage.ReturnItemTypeSelectedByIndex(0));
      takeoffItemDataReturnedFromTakeoffManagerTable.Quantities = new Dictionary<Quantity, decimal>();

      List<Quantity> quantitiesForTheGivenItemType = _itemTypeQuantitiesMapping.ItemTypeToQuantities[_takeoffItemDataProvided.ItemType];
      foreach (var quantity in quantitiesForTheGivenItemType)
      {
        string valueReturnedFromQtyCell = _takeoffManagerTablePage.GetGridCellValueByIndex(quantity.ToString(), 0);
        decimal quantityGridCellValue = Math.Round(decimal.Parse(valueReturnedFromQtyCell), 2);
        takeoffItemDataReturnedFromTakeoffManagerTable.Quantities.Add(quantity, quantityGridCellValue);
      }

      Assert.Equal(_takeoffItemDataProvided.Description, takeoffItemDataReturnedFromTakeoffManagerTable.Description);
      Assert.Equal(_takeoffItemDataProvided.ItemType, takeoffItemDataReturnedFromTakeoffManagerTable.ItemType);
      _assertHelper.AssertTakeoffQuantitiesAreEqual(_takeoffItemDataProvided.Quantities, takeoffItemDataReturnedFromTakeoffManagerTable.Quantities);
    }

    [When(@"the estimator performs a takeoff for a Window-based Item with the Count quantity field linked to an annotation on the drawing")]
    [Given(@"performed a takeoff for a Window-based Item with the Count quantity field linked to an annotation on the drawing")]
    public void WhenTheEstimatorPerformsATakeoffForAWindow_BasedItemWithTheCountQuantityFieldLinkedToAnAnnotationOnTheDrawing()
    {
      // Create a new job, upload a drawing and set the scale
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");

      // Select the Quantity Takeoff link from the left hand navigation panel
      _takeoffManagerHelper.ClickQuantityTakeoffLink();

      // Adds a Window based Takeoff Item with the Count quantity field linked to an annotation on the drawing
      _takeoffManagerHelper.AddTakeoffItemWithLinkedQuantity(TakeoffItemDescription, ItemType.Window, Quantity.count);
    }

    [When(@"the estimator performs a takeoff for a Window-based Item with the quantities linked to annotations on the drawing")]
    public void WhenTheEstimatorPerformsATakeoffForAWindow_BasedItemWithTheQuantitiesLinkedToAnnotationsOnTheDrawing()
    {
      // Create a new job, upload a drawing and set the scale
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");

      // Select the Quantity Takeoff link from the left hand navigation panel
      _takeoffManagerHelper.ClickQuantityTakeoffLink();

      // Adds a Window based Takeoff Item with the quantities linked to annotations on the drawing
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _takeoffItemDataProvided.ItemType = ItemType.Window;
      _takeoffManagerHelper.AddTakeoffItemWithAllQuantitiesLinkedToAnnotations(_takeoffItemDataProvided.Description, _takeoffItemDataProvided.ItemType);

      var quantitiesDerived = quantitiesDerivedFromAnnotations.Quantities[_takeoffItemDataProvided.ItemType][_isMetric ? UnitOfMeasure.Metric : UnitOfMeasure.Imperial];
      foreach (Quantity key in quantitiesDerived.Keys)
      {
        if (!Enum.IsDefined(typeof(Quantity), key))
        {
          throw new Exception($"Key \"{key}\" not found in the Quantity enum");
        }
      }
      _takeoffItemDataProvided.Quantities = quantitiesDerived;
    }
  }
}
