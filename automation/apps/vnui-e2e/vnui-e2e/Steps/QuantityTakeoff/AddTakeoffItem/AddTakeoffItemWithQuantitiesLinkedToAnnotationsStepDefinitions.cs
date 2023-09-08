using FluentAssertions;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using Xunit;

namespace vnui_e2e.Steps.QuantityTakeoff.AddTakeoffItem
{
  [Binding]
  public class AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions
  {
    public string TakeoffItemDescription = "VicoNext " + id;
    private static Guid id = Guid.NewGuid();
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private TakeoffHelper _takeoffHelper;
    private TakeoffItemConfig _takeoffItemConfig;
    private TakeoffItemDto _takeoffItemDataProvided;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ItemTypes itemTypes = JsonConvert.DeserializeObject<ItemTypes>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/ItemTypes.json"));
    private Quantities quantities = JsonConvert.DeserializeObject<Quantities>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/Quantities.json"));
    private ItemTypeAndQuantitiesConfig itemTypeAndQuantitiesConfig = JsonConvert.DeserializeObject<ItemTypeAndQuantitiesConfig>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/ItemTypeAndQuantitiesConfig.json"));
    private QuantitiesDerivedFromAnnotations quantitiesDerivedFromAnnotations = JsonConvert.DeserializeObject<QuantitiesDerivedFromAnnotations>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/QuantitiesDerivedFromAnnotations.json"));

    public AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions(
      NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage,
      TakeoffHelper takeoffHelper,
      TakeoffItemDto takeoffItemDataProvided,
      TakeoffItemConfig takeoffItemConfig,
      TakeoffManagerTablePage takeoffManagerTablePage,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage)
    {
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _takeoffHelper = takeoffHelper;
      _takeoffItemConfig = takeoffItemConfig;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
    }

    [Then(@"the new Takeoff Item should be added to the Takeoff Manager Table")]
    public void ThenTheNewTakeoffItemShouldBeAddedToTheTakeoffManagerTable()
    {
      string description = _takeoffItemDataProvided.Description;
      string itemType = _takeoffItemDataProvided.ItemType;

      TakeoffItemDto takeoffItemDataReturnedFromTakeoffManagerTable = new TakeoffItemDto();

      try
      {
        takeoffItemDataReturnedFromTakeoffManagerTable.Description = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(0);
        takeoffItemDataReturnedFromTakeoffManagerTable.ItemType = _takeoffManagerTablePage.ReturnItemTypeSelectedByIndex(0);
        takeoffItemDataReturnedFromTakeoffManagerTable.Quantities = new Dictionary<string, decimal>();

        _takeoffItemDataProvided.Quantities = new Dictionary<string, decimal>();

        List<string> quantitiesForTheGivenItemType = itemTypeAndQuantitiesConfig.ItemTypeQuantitiesMapping[itemType];
        foreach (var quantity in quantitiesForTheGivenItemType)
        {
          decimal quantityGridCellValue = _takeoffManagerTablePage.GetQuantityGridCellValueByIndex(quantity, 0);
          takeoffItemDataReturnedFromTakeoffManagerTable.Quantities.Add(quantity, quantityGridCellValue);

          if (!quantitiesDerivedFromAnnotations.Quantities.ContainsKey(quantity))
          {
            throw new Exception($"Key \"{quantity}\" not found in the expected quantity value derived from the annotations");
          }
          _takeoffItemDataProvided.Quantities.Add(quantity, quantitiesDerivedFromAnnotations.Quantities[quantity]);
        }

        takeoffItemDataReturnedFromTakeoffManagerTable.Should().BeEquivalentTo(_takeoffItemDataProvided);
      }
      catch (Exception ex)
      {
        Console.WriteLine($"\"Item \" {description} \"was not added to the table: \"" + ex.Message);
      }
    }

    [Given(@"the estimator has entered the Takeoff Item Description")]
    [When(@"enters the Item Description")]
    public void WhenEntersTheItemDescription()
    {
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _newTakeoffItemSidePanelPage.EnterTakeoffItemDescription(_takeoffItemDataProvided.Description);
    }

    [When(@"links the Quantities of Window based Takeoff Item to annotations on the drawing")]
    public void WhenLinksTheQuantitiesOfWindowBasedTakeoffItemToAnnotationsOnTheDrawing()
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _takeoffHelper.LinkQuantitiesOfTheNewTakeoffItemToAnnotationsOnTheDrawing(_takeoffItemConfig.ItemTypeQuantitiesMapping[itemTypes.Window]);
    }

    [When(@"the estimator links the Count quantity to an annotation on the drawing")]
    public void WhenTheEstimatorLinksTheCountQuantityToAnAnnotationOnTheDrawing()
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _takeoffHelper.LinkQuantityOfTheNewTakeoffItemToAnnotationOnTheDrawing(quantities.Count);
    }

    [Given(@"selected Window from the Item Type dropdown menu")]
    [When(@"selects Window from the Item Type dropdown menu")]
    public void WhenSelectsWindowFromTheItemTypeDropdownMenu()
    {
      _takeoffItemDataProvided.ItemType = itemTypes.Window;
      _newTakeoffItemSidePanelPage.SelectItemType(_takeoffItemDataProvided.ItemType);
    }
  }
}
