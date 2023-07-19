using FluentAssertions;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using OpenQA.Selenium;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using Xunit;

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
    private QuantitiesDerivedFromAnnotations _quantitiesDerivedFromAnnotations;

    private static Guid id = Guid.NewGuid();
    public string TakeoffItemDescription = "VicoNext " + id;

    public AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions(
      NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage,
      NewTakeoffItemSidePanelHelper newTakeoffItemSidePanelHelper,
      TakeoffItemDto takeoffItemDataProvided,
      TakeoffItemConfig takeoffItemConfig,
      TakeoffManagerTablePage takeoffManagerTablePage,
      ActionsHelper actionsHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      QuantitiesDerivedFromAnnotations quantitiesDerivedFromAnnotations)
    {
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _newTakeoffItemSidePanelHelper = newTakeoffItemSidePanelHelper;
      _takeoffItemConfig = takeoffItemConfig;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _actionsHelper = actionsHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _quantitiesDerivedFromAnnotations = quantitiesDerivedFromAnnotations;
    }

    [When(@"enters the Item Description")]
    public void WhenEntersTheItemDescription()
    {
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _newTakeoffItemSidePanelPage.EnterTakeoffItemDescription(_takeoffItemDataProvided.Description);
    }

    [When(@"selects the ""([^""]*)"" option as the Item Type")]
    public void WhenSelectsTheOptionAsTheItemType(string itemType)
    {
      _takeoffItemDataProvided.ItemType = itemType;
      _newTakeoffItemSidePanelPage.SelectItemType(_takeoffItemDataProvided.ItemType);
    }

    [When(@"links the Takeoff Quantities for Item Type ""([^""]*)"" to annotations on the drawing")]
    public void WhenLinksTheTakeoffQuantitiesForItemTypeToAnnotationsOnTheDrawing(string itemType)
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

      List<string> quantitiesForTheGivenItemType = _takeoffItemConfig.ItemTypeQuantitiesMapping[itemType];
      foreach (var quantity in quantitiesForTheGivenItemType)
      {
        var quantityCell = By.XPath("//div[starts-with(@data-test-field, '" + quantity + "')]");
        string text = _actionsHelper.ReturnText(quantityCell, index);
        decimal quantityGridCellValue = decimal.Parse(text);
        takeoffItemDataReturnedFromTakeoffManagerTable.Quantities.Add(quantity, Math.Round(quantityGridCellValue, 2));

        if (!_quantitiesDerivedFromAnnotations.Quantities.ContainsKey(quantity))
        {
          throw new Exception($"Key \"{quantity}\" not found in the expected quantity value derived from the annotations");
        }
        _takeoffItemDataProvided.Quantities.Add(quantity, _quantitiesDerivedFromAnnotations.Quantities[quantity]);
      }

      takeoffItemDataReturnedFromTakeoffManagerTable.Should().BeEquivalentTo(_takeoffItemDataProvided);
    }
  }
}
