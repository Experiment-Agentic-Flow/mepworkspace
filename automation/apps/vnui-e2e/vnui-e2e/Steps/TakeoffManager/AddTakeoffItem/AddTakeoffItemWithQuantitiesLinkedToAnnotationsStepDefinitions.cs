using FluentAssertions;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;

namespace vnui_e2e.Steps.TakeoffManager.AddTakeoffItem
{
  [Binding]
  public class AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions
  {
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private NewTakeoffItemSidePanelHelper _newTakeoffItemSidePanelHelper;
    private TakeoffItemConfig _takeoffItemConfig;
    private TakeoffItemDto _takeoffItemDataProvided;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ActionsHelper _actionsHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private TakeoffManagerTableHelper _takeoffManagerTableHelper;

    private static Guid id = Guid.NewGuid();
    public string TakeoffItemDescription = "VicoNext " + id;

    private ItemTypeAndQuantitiesConfig itemTypeAndQuantitiesConfig = JsonConvert.DeserializeObject<ItemTypeAndQuantitiesConfig>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/ItemTypeAndQuantitiesConfig.json"));
    private QuantitiesDerivedFromAnnotations quantitiesDerivedFromAnnotations = JsonConvert.DeserializeObject<QuantitiesDerivedFromAnnotations>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/QuantitiesDerivedFromAnnotations.json"));

    public AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions(
      NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage,
      NewTakeoffItemSidePanelHelper newTakeoffItemSidePanelHelper,
      TakeoffItemDto takeoffItemDataProvided,
      TakeoffItemConfig takeoffItemConfig,
      TakeoffManagerTablePage takeoffManagerTablePage,
      ActionsHelper actionsHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      TakeoffManagerTableHelper takeoffManagerTableHelper)
    {
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _newTakeoffItemSidePanelHelper = newTakeoffItemSidePanelHelper;
      _takeoffItemConfig = takeoffItemConfig;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _actionsHelper = actionsHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _takeoffManagerTableHelper = takeoffManagerTableHelper;
    }

    [When(@"enters the Item Description")]
    public void WhenEntersTheItemDescription()
    {
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _newTakeoffItemSidePanelPage.EnterTakeoffItemDescription(_takeoffItemDataProvided.Description);
    }

    [When(@"selects (.*) from the Item Type dropdown menu")]
    public void WhenSelectsFromTheItemTypeDropdownMenu(string itemType)
    {
      _takeoffItemDataProvided.ItemType = itemType;
      _newTakeoffItemSidePanelPage.SelectItemType(_takeoffItemDataProvided.ItemType);
    }

    [When(@"links the Takeoff Quantities of (.*) to annotations on the drawing")]
    public void WhenLinksTheTakeoffQuantitiesOfItemTypeToAnnotationsOnTheDrawing(string itemType)
    {
      if (_takeoffItemConfig.ItemTypeQuantitiesMapping.ContainsKey(itemType))
      {
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _newTakeoffItemSidePanelHelper.LinkQuantitiesToAnnotationsOnTheDrawing(_takeoffItemConfig.ItemTypeQuantitiesMapping[itemType]);
      }
      else
      {
        throw new ArgumentException($"Item type \"{itemType}\" not found in the configuration");
      }
    }

    [Then(@"the new Takeoff Item should be added to the Takeoff Manager Table")]
    public void ThenTheNewTakeoffItemShouldBeAddedToTheTakeoffManagerTable()
    {
      string description = _takeoffItemDataProvided.Description;
      string itemType = _takeoffItemDataProvided.ItemType;

      int index = _takeoffManagerTablePage.ReturnListOfTakeoffItemDescription().FindIndex(x => x == description);
      if (index == -1)
      {
        throw new Exception($"Added Takeoff Item \"{description}\" not found in the Takeoff Manager Table");
      }

      TakeoffItemDto takeoffItemDataReturnedFromTakeoffManagerTable = new TakeoffItemDto
      {
        Description = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(index),
        ItemType = _takeoffManagerTablePage.ReturnItemTypeSelectedByIndex(index),
        Quantities = new Dictionary<string, decimal>()
      };

      _takeoffItemDataProvided.Quantities = new Dictionary<string, decimal>();

      List<string> quantitiesForTheGivenItemType = itemTypeAndQuantitiesConfig.ItemTypeQuantitiesMapping[itemType];
      foreach (var quantity in quantitiesForTheGivenItemType)
      {
        decimal quantityGridCellValue = _takeoffManagerTableHelper.GetQuantityGridCellValueByIndex(quantity, index);
        takeoffItemDataReturnedFromTakeoffManagerTable.Quantities.Add(quantity, quantityGridCellValue);

        if (!quantitiesDerivedFromAnnotations.Quantities.ContainsKey(quantity))
        {
          throw new Exception($"Key \"{quantity}\" not found in the expected quantity value derived from the annotations");
        }
        _takeoffItemDataProvided.Quantities.Add(quantity, quantitiesDerivedFromAnnotations.Quantities[quantity]);
      }

      takeoffItemDataReturnedFromTakeoffManagerTable.Should().BeEquivalentTo(_takeoffItemDataProvided);
    }
  }
}
