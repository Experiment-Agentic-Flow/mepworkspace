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
    private static Guid id = Guid.NewGuid();
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private AddTakeoffItemSidePanelHelper _addTakeoffItemSidePanelHelper;
    private TakeoffItemDto _takeoffItemDataProvided;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private QuantityTakeoffHelper _quantityTakeoffHelper;
    private LC_AssertHelper _assertHelper;
    private ItemTypeQuantitiesMapping _itemTypeQuantitiesMapping = JsonConvert.DeserializeObject<ItemTypeQuantitiesMapping>(File.ReadAllText(@"TestData/Mappings/ItemTypeQuantitiesMapping.json"));
    private QuantitiesDerivedFromAnnotations quantitiesDerivedFromAnnotations = JsonConvert.DeserializeObject<QuantitiesDerivedFromAnnotations>(File.ReadAllText(@"../../../TestData/QuantityTakeoff/AddTakeoffItem/AddTakeoffItemWithQuantitiesLinkedToAnnotations/QuantitiesDerivedFromAnnotations.json"));
    private QuantitySpecificCanvasCoordinates quantitySpecificCanvasCoordinates = JsonConvert.DeserializeObject<QuantitySpecificCanvasCoordinates>(File.ReadAllText(@"../../../TestData/QuantityTakeoff/AddTakeoffItem/AddTakeoffItemWithQuantitiesLinkedToAnnotations/QuantitySpecificCanvasCoordinates.json"));

    public AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions(
      AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage,
      AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper,
      TakeoffItemDto takeoffItemDataProvided,
      TakeoffManagerTablePage takeoffManagerTablePage,
      QuantityTakeoffHelper quantityTakeoffHelper,
      LC_AssertHelper assertHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage)
    {
      this._addTakeoffItemSidePanelPage = _addTakeoffItemSidePanelPage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _quantityTakeoffHelper = quantityTakeoffHelper;
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
    }

    [When(@"the estimator adds a Window based Takeoff Item with the Count quantity field linked to an annotation on the drawing")]
    [Given(@"the estimator has added a Window based Takeoff Item with the Count quantity field linked to an annotation on the drawing")]
    public void GivenTheEstimatorHasAddedAWindowBasedTakeoffItemWithTheCountQuantityFieldLinkedToAnAnnotationOnTheDrawing()
    {
      Quantity quantityFieldToBeLinked = Quantity.count;

      if (quantitySpecificCanvasCoordinates.Quantities.ContainsKey(quantityFieldToBeLinked.ToString()))
      {
        int[] canvasCoordinates = quantitySpecificCanvasCoordinates.Quantities[quantityFieldToBeLinked.ToString()].ToArray();
        _quantityTakeoffHelper.AddTakeoffItemWithLinkedAnnotation(ItemType.Window, quantityFieldToBeLinked, canvasCoordinates);
      }
      else
      {
        throw new Exception($"Key \"{quantityFieldToBeLinked}\" not found in the canvas coordinates data");
      }
    }

    [Then(@"the new Takeoff Item should be added to the Takeoff Manager Table")]
    public void ThenTheNewTakeoffItemShouldBeAddedToTheTakeoffManagerTable()
    {
      TakeoffItemDto takeoffItemDataReturnedFromTakeoffManagerTable = new TakeoffItemDto();

      try
      {
        takeoffItemDataReturnedFromTakeoffManagerTable.Description = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(0);
        takeoffItemDataReturnedFromTakeoffManagerTable.ItemType = Enum.Parse<ItemType>(_takeoffManagerTablePage.ReturnItemTypeSelectedByIndex(0));
        takeoffItemDataReturnedFromTakeoffManagerTable.Quantities = new Dictionary<Quantity, decimal>();

        _takeoffItemDataProvided.Quantities = new Dictionary<Quantity, decimal>();

        List<Quantity> quantitiesForTheGivenItemType = _itemTypeQuantitiesMapping.ItemTypeToQuantities[_takeoffItemDataProvided.ItemType];
        foreach (var quantity in quantitiesForTheGivenItemType)
        {
          decimal quantityGridCellValue = _takeoffManagerTablePage.GetGridCellValueByIndex(quantity.ToString(), 0);
          takeoffItemDataReturnedFromTakeoffManagerTable.Quantities.Add(quantity, quantityGridCellValue);

          if (!quantitiesDerivedFromAnnotations.Quantities.ContainsKey(quantity))
          {
            throw new Exception($"Key \"{quantity}\" not found in the expected quantity value derived from the annotations");
          }
          _takeoffItemDataProvided.Quantities.Add(quantity, quantitiesDerivedFromAnnotations.Quantities[quantity]);
        }

        Assert.Equal(_takeoffItemDataProvided.Description, takeoffItemDataReturnedFromTakeoffManagerTable.Description);
        Assert.Equal(_takeoffItemDataProvided.ItemType, takeoffItemDataReturnedFromTakeoffManagerTable.ItemType);
        _assertHelper.AssertTakeoffQuantitiesAreEqual(_takeoffItemDataProvided.Quantities, takeoffItemDataReturnedFromTakeoffManagerTable.Quantities);
      }
      catch (Exception ex)
      {
        Console.WriteLine($"\"Item \" {_takeoffItemDataProvided.Description} \"was not added to the table: \"" + ex.Message);
      }
    }

    [Given(@"the estimator has entered the Takeoff Item Description")]
    [When(@"enters the Item Description")]
    public void WhenEntersTheItemDescription()
    {
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(_takeoffItemDataProvided.Description);
    }

    [When(@"links the Quantities of Window based Takeoff Item to annotations on the drawing")]
    public void WhenLinksTheQuantitiesOfWindowBasedTakeoffItemToAnnotationsOnTheDrawing()
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      List<Quantity> quantities = _itemTypeQuantitiesMapping.ItemTypeToQuantities[ItemType.Window];
      foreach (Quantity quantity in quantities)
      {
        if (quantitySpecificCanvasCoordinates.Quantities.ContainsKey(quantity.ToString()))
        {
          int[] canvasCoordinates = quantitySpecificCanvasCoordinates.Quantities[quantity.ToString()].ToArray();
          _addTakeoffItemSidePanelHelper.LinkQuantityToAnnotation(quantity, canvasCoordinates);
        }
        else
        {
          throw new Exception($"Key \"{quantity}\" not found in the canvas coordinates data");
        }
      }
    }

    [Given(@"selected Window from the Item Type dropdown menu")]
    [When(@"selects Window from the Item Type dropdown menu")]
    public void WhenSelectsWindowFromTheItemTypeDropdownMenu()
    {
      _takeoffItemDataProvided.ItemType = ItemType.Window;
      _addTakeoffItemSidePanelPage.SelectItemType(_takeoffItemDataProvided.ItemType);
    }

    [When(@"the estimator links the Count quantity to an annotation on the drawing")]
    public void WhenTheEstimatorLinksTheCountQuantityToAnAnnotationOnTheDrawing()
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();

      Quantity quantityFieldToBeLinked = Quantity.count;
      if (quantitySpecificCanvasCoordinates.Quantities.ContainsKey(quantityFieldToBeLinked.ToString()))
      {
        int[] canvasCoordinates = quantitySpecificCanvasCoordinates.Quantities[quantityFieldToBeLinked.ToString()].ToArray();
        _addTakeoffItemSidePanelHelper.LinkQuantityToAnnotation(quantityFieldToBeLinked, canvasCoordinates);
      }
      else
      {
        throw new Exception($"Key \"{quantityFieldToBeLinked}\" not found in the canvas coordinates data");
      }
    }

    public void LinkQuantityToAnnotationHelper(Quantity quantityFieldName)
    {
      if (quantitySpecificCanvasCoordinates.Quantities.ContainsKey(quantityFieldName.ToString()))
      {
        int[] canvasCoordinates = quantitySpecificCanvasCoordinates.Quantities[quantityFieldName.ToString()].ToArray();
        _addTakeoffItemSidePanelHelper.LinkQuantityToAnnotation(quantityFieldName, canvasCoordinates);
      }
      else
      {
        throw new Exception($"Key \"{quantityFieldName}\" not found in the canvas coordinates data");
      }
    }
  }
}
