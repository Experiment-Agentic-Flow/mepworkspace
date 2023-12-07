using liveCount_e2e.Helper;
using liveCount_e2e.TestData.QuantityTakeoff.AddTakeoffItem.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using MEP.automation.graphicalTakeoff.Pages;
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

namespace liveCount_e2e.Steps.QuantityTakeoff.AddTakeoffItem
{
  [Binding]
  public class AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions
  {
    public string TakeoffItemDescription = "VicoNext " + id;
    private readonly bool _isMetric;
    private static Guid id = Guid.NewGuid();
    private AddTakeoffItemSidePanelHelper _addTakeoffItemSidePanelHelper;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private LC_AssertHelper _assertHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private ItemTypeQuantitiesMapping _itemTypeQuantitiesMapping = JsonConvert.DeserializeObject<ItemTypeQuantitiesMapping>(File.ReadAllText(@"TestData/Mappings/ItemTypeQuantitiesMapping.json"));
    private QuantityTakeoffHelper _quantityTakeoffHelper;
    private TakeoffItemDto _takeoffItemDataProvided;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private QuantitiesDerivedFromAnnotations quantitiesDerivedFromAnnotations = JsonConvert.DeserializeObject<QuantitiesDerivedFromAnnotations>(File.ReadAllText(@"../../../TestData/QuantityTakeoff/AddTakeoffItem/AddTakeoffItemWithQuantitiesLinkedToAnnotations/QuantitiesDerivedFromAnnotations.json"));
    private QuantitySpecificCanvasCoordinates quantitySpecificCanvasCoordinates = JsonConvert.DeserializeObject<QuantitySpecificCanvasCoordinates>(File.ReadAllText(@"../../../TestData/QuantityTakeoff/AddTakeoffItem/AddTakeoffItemWithQuantitiesLinkedToAnnotations/QuantitySpecificCanvasCoordinates.json"));

    public AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions(
      AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage,
      AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper,
      TakeoffItemDto takeoffItemDataProvided,
      TakeoffManagerTablePage takeoffManagerTablePage,
      QuantityTakeoffHelper quantityTakeoffHelper,
      LC_AssertHelper assertHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      ScenarioContext scenarioContext)
    {
      this._addTakeoffItemSidePanelPage = _addTakeoffItemSidePanelPage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _quantityTakeoffHelper = quantityTakeoffHelper;
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _isMetric = scenarioContext.IsMetric();
    }

    public void LinkQuantityToAnnotationHelper(Quantity quantityFieldName)
    {
      if (quantitySpecificCanvasCoordinates.Quantities.ContainsKey(quantityFieldName))
      {
        int[] canvasCoordinates = quantitySpecificCanvasCoordinates.Quantities[quantityFieldName];
        _addTakeoffItemSidePanelHelper.LinkQuantityToAnnotation(quantityFieldName, canvasCoordinates);
      }
      else
      {
        throw new Exception($"Key \"{quantityFieldName}\" not found in the canvas coordinates data");
      }
    }

    public void TakeoffAnItemWithTheQuantitiesLinkedToAnnotationsOnTheDrawingHelper(ItemType itemType)
    {
      // Create a new job, upload a drawing and set the scale
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");

      // Select the Quantity Takeoff link from the left hand navigation panel
      _quantityTakeoffHelper.ClickQuantityTakeoffLink();

      // Open Add Takeoff Item side panel and enter the item description
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(_takeoffItemDataProvided.Description);

      // Select the item type
      _takeoffItemDataProvided.ItemType = itemType;
      _addTakeoffItemSidePanelPage.SelectItemType(_takeoffItemDataProvided.ItemType);

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();

      // Link the quantities to annotations on the drawing
      _takeoffItemDataProvided.Quantities = new Dictionary<Quantity, decimal>();

      var derivedQuantities = quantitiesDerivedFromAnnotations.Quantities[UnitOfMeasure.Imperial];

      if (_isMetric)
      {
        derivedQuantities = quantitiesDerivedFromAnnotations.Quantities[UnitOfMeasure.Metric];
      }

      List<Quantity> quantities = _itemTypeQuantitiesMapping.ItemTypeToQuantities[_takeoffItemDataProvided.ItemType];
      foreach (Quantity quantity in quantities)
      {
        LinkQuantityToAnnotationHelper(quantity);

        if (!derivedQuantities.ContainsKey(quantity))
        {
          throw new Exception($"Key \"{quantity}\" not found in the expected quantity value derived from the annotations");
        }
        _takeoffItemDataProvided.Quantities.Add(quantity, derivedQuantities[quantity]);
      }

      // Click the Add Takeoff button on the side panel
      _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
    }

    [Given(@"opened the Add Takeoff Item side panel, entered the Item Description, selected Window from the Item Type dropdown, and linked the Count quantity to an annotation")]
    public void GivenOpenedTheAddTakeoffItemSidePanelEnteredTheItemDescriptionSelectedWindowFromTheItemTypeDropdownAndLinkedTheCountQuantityToAnAnnotation()
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(TakeoffItemDescription);
      _addTakeoffItemSidePanelPage.SelectItemType(ItemType.Window);
      LinkQuantityToAnnotationHelper(Quantity.count);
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
        decimal quantityGridCellValue = _takeoffManagerTablePage.GetGridCellValueByIndex(quantity.ToString(), 0);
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
      _quantityTakeoffHelper.ClickQuantityTakeoffLink();

      // Adds a Window based Takeoff Item with the Count quantity field linked to an annotation on the drawing
      Quantity quantityFieldToBeLinked = Quantity.count;

      if (quantitySpecificCanvasCoordinates.Quantities.ContainsKey(quantityFieldToBeLinked))
      {
        int[] canvasCoordinates = quantitySpecificCanvasCoordinates.Quantities[quantityFieldToBeLinked];
        _quantityTakeoffHelper.AddTakeoffItemWithLinkedQuantity(ItemType.Window, quantityFieldToBeLinked, canvasCoordinates);
      }
      else
      {
        throw new Exception($"Key \"{quantityFieldToBeLinked}\" not found in the canvas coordinates data");
      }
    }

    [When(@"the estimator performs a takeoff for a Window-based Item with the quantities linked to annotations on the drawing")]
    public void WhenTheEstimatorPerformsATakeoffForAWindow_BasedItemWithTheQuantitiesLinkedToAnnotationsOnTheDrawing()
    {
      TakeoffAnItemWithTheQuantitiesLinkedToAnnotationsOnTheDrawingHelper(ItemType.Window);
    }
  }
}
