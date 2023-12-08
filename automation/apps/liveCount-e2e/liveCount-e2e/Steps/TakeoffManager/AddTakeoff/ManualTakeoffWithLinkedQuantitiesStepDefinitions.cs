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

namespace liveCount_e2e.Steps.TakeoffManager.AddTakeoff
{
  [Binding]
  public class ManualTakeoffWithLinkedQuantitiesStepDefinitions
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
    private TakeoffManagerHelper _takeoffManagerHelper;
    private TakeoffItemDto _takeoffItemDataProvided;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private QuantitiesDerivedFromAnnotations quantitiesDerivedFromAnnotations = JsonConvert.DeserializeObject<QuantitiesDerivedFromAnnotations>(File.ReadAllText(@"../../../TestData/TakeoffManager/AddTakeoff/ManualTakeoffWithLinkedQuantities/QuantitiesDerivedFromAnnotations.json"));

    public ManualTakeoffWithLinkedQuantitiesStepDefinitions(
      AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage,
      AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper,
      TakeoffItemDto takeoffItemDataProvided,
      TakeoffManagerTablePage takeoffManagerTablePage,
      TakeoffManagerHelper takeoffManagerHelper,
      LC_AssertHelper assertHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      ScenarioContext scenarioContext)
    {
      this._addTakeoffItemSidePanelPage = _addTakeoffItemSidePanelPage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffManagerHelper = takeoffManagerHelper;
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _isMetric = scenarioContext.IsMetric();
    }

    [Given(@"opened the Add Takeoff Item side panel, entered the Item Description, selected Window from the Item Type dropdown, and linked the Count quantity to an annotation")]
    public void GivenOpenedTheAddTakeoffItemSidePanelEnteredTheItemDescriptionSelectedWindowFromTheItemTypeDropdownAndLinkedTheCountQuantityToAnAnnotation()
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(TakeoffItemDescription);
      _addTakeoffItemSidePanelPage.SelectItemType(ItemType.Window);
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
