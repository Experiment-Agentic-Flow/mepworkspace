using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.QuantityTakeoff.AddTakeoffItem.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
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

namespace liveCount_e2e.Helper
{
  public class TakeoffManagerHelper
  {
    private AddTakeoffItemSidePanelHelper _addTakeoffItemSidePanelHelper;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private Spinners _spinner;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WaitHelper _waitHelper;
    private QuantitySpecificCanvasCoordinates quantitySpecificCanvasCoordinates = JsonConvert.DeserializeObject<QuantitySpecificCanvasCoordinates>(File.ReadAllText(@"../../../TestData/TakeoffManager/AddTakeoff/ManualTakeoffWithLinkedQuantities/QuantitySpecificCanvasCoordinates.json"));
    private ItemTypeQuantitiesMapping _itemTypeQuantitiesMapping = JsonConvert.DeserializeObject<ItemTypeQuantitiesMapping>(File.ReadAllText(@"TestData/Mappings/ItemTypeQuantitiesMapping.json"));

    public TakeoffManagerHelper(
      TakeoffManagerTablePage takeoffManagerTablePage,
      AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      Spinners spinner,
      WaitHelper waitHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    // Adds a new takeoff item with all the quantity fields linked to annotations on the drawing
    public void AddTakeoffItemWithAllQuantitiesLinkedToAnnotations(string itemDescription, ItemType itemTypeName)
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(itemDescription);
      _addTakeoffItemSidePanelPage.SelectItemType(itemTypeName);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      List<Quantity> quantities = _itemTypeQuantitiesMapping.ItemTypeToQuantities[itemTypeName];
      foreach (Quantity quantity in quantities)
      {
        LinkQuantityToAnnotationOnCanvas(quantity);
      }
      _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
    }

    // Adds a new takeoff item with one of the quantity fields linked to an annotation on the drawing
    public void AddTakeoffItemWithLinkedQuantity(string itemDescription, ItemType itemTypeName, Quantity quantityFieldToBeLinked)
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(itemDescription);
      _addTakeoffItemSidePanelPage.SelectItemType(itemTypeName);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      LinkQuantityToAnnotationOnCanvas(quantityFieldToBeLinked);
      _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
    }

    // Adds a new takeoff item with manually entered quantity values
    public void AddTakeoffItemWithManualQuantities(TakeoffItemDto takeoffItemDetails)
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelHelper.EnterDetailsForTheNewTakeoffItem(takeoffItemDetails);
      _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
    }

    // Clicks the Quantity Takeoff link from the left hand navigation panel
    public void ClickQuantityTakeoffLink()
    {
      _leftHandNavigationPanelPage.ClickQuantityTakeoffLink();
      _waitHelper.WaitUntilUrlContains("quantity-takeoff", Times.MINUTE);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    // Links the provided quantity to the annotation on the drawing
    // based on the canvas coordinates data available for the quantity provided as its argument
    public void LinkQuantityToAnnotationOnCanvas(Quantity quantityFieldToBeLinked)
    {
      if (quantitySpecificCanvasCoordinates.Quantities.ContainsKey(quantityFieldToBeLinked))
      {
        int[] canvasCoordinates = quantitySpecificCanvasCoordinates.Quantities[quantityFieldToBeLinked];
        _addTakeoffItemSidePanelHelper.LinkQuantityToAnnotation(quantityFieldToBeLinked, canvasCoordinates);
      }
      else
      {
        throw new Exception($"Key \"{quantityFieldToBeLinked}\" not found in the canvas coordinates data");
      }
    }
  }
}
