using System;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;

namespace vnui_e2e.Steps.TakeoffManager.AddTakeoffItem
{
  [Binding]
  public class AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions
  {

    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private NewTakeoffItemSidePanelHelper _newTakeoffItemSidePanelHelper;
    private TakeoffItemConfig _takeoffItemConfig;
    private TakeoffItemDto _takeoffItemData;

    static Guid id = Guid.NewGuid();
    public string TakeoffItemDescription = "VicoNext " + id;

    public AddTakeoffItemWithQuantitiesLinkedToAnnotationsStepDefinitions(NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage, NewTakeoffItemSidePanelHelper newTakeoffItemSidePanelHelper, TakeoffItemDto takeoffItemData, TakeoffItemConfig takeoffItemConfig)
    {
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _newTakeoffItemSidePanelHelper = newTakeoffItemSidePanelHelper;
      _takeoffItemConfig = takeoffItemConfig;
      _takeoffItemData = takeoffItemData;
    }

    [When(@"enters the Item Description")]
    public void WhenEntersTheItemDescription()
    {
      _takeoffItemData.Description = TakeoffItemDescription;
      _newTakeoffItemSidePanelPage.EnterTakeoffItemDescription(_takeoffItemData.Description);
    }

    [When(@"selects the ""([^""]*)"" option as the Item Type")]
    public void WhenSelectsTheOptionAsTheItemType(string itemType)
    {
      _takeoffItemData.ItemType = itemType;
      _newTakeoffItemSidePanelPage.SelectItemType(_takeoffItemData.ItemType);
    }

    [When(@"links the Takeoff Quantities for Item Type ""([^""]*)"" to annotations on the drawing")]
    public void WhenLinksTheTakeoffQuantitiesForItemTypeToAnnotationsOnTheDrawing(string itemType)
    {
      if (_takeoffItemConfig.ItemTypeQuantitiesMapping.ContainsKey(itemType))
      {
        _newTakeoffItemSidePanelHelper.LinkQuantitiesToAnnotationsOnTheDrawing(_takeoffItemConfig.ItemTypeQuantitiesMapping[itemType]);
      }
    }

    [Then(@"the new Takeoff Item should be added to the Takeoff Manager Table")]
    public void ThenTheNewTakeoffItemShouldBeAddedToTheTakeoffManagerTable()
    {
      throw new PendingStepException();
    }
  }
}
