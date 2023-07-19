using FluentAssertions;
using MEP.automation.core;
using Newtonsoft.Json;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using Xunit;

namespace vnui_e2e.Steps.TakeoffManager.AddTakeoffItem
{
  [Binding]
  public class AddTakeoffItemWithoutDefiningQuantitiesStepDefinitions
  {
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private NewTakeoffItemSidePanelHelper _newTakeoffItemSidePanelHelper;
    private WebDriverManager _driverManager;

    private TakeoffItemDto? _takeoffItemDataJson;

    public AddTakeoffItemWithoutDefiningQuantitiesStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage, NewTakeoffItemSidePanelHelper newTakeoffItemSidePanelHelper, WebDriverManager driverManager)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _newTakeoffItemSidePanelHelper = newTakeoffItemSidePanelHelper;
      _driverManager = driverManager;

      _takeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/AddTakeoffItem/AddNewTakeoffItemData.json"));
    }

    [When(@"the estimator clicks the Add Takeoff button")]
    [Given(@"the New Takeoff Item side panel is opened")]
    public void WhenTheEstimatorClicksTheAddTakeoffButton()
    {
      if (!_newTakeoffItemSidePanelPage.IsSidePanelDisplayed())
      {
        _takeoffManagerTablePage.ClickAddTakeoffButton();
      }
    }

    [When(@"enters the Takeoff Item details")]
    [Given(@"the estimator has entered the Takeoff Item details")]
    public void WhenEntersTheTakeoffItemDetails()
    {
      if (_takeoffItemDataJson != null)
      {
        _newTakeoffItemSidePanelHelper.EnterItemDetails(_takeoffItemDataJson);
      }
    }

    [When(@"clicks the Create Takeoff button")]
    public void WhenClicksTheCreateTakeoffButton()
    {
      _newTakeoffItemSidePanelHelper.ClickCreateTakeoffButton();
    }

    [Then(@"the Takeoff Item should be added to the Takeoff Manager Table")]
    public void ThenTheTakeoffItemShouldBeAddedToTheTakeoffManagerTable()
    {
      if (_takeoffItemDataJson != null)
      {
        int index = _takeoffManagerTablePage.ReturnListOfTakeoffItemDescription().FindIndex(x => x == _takeoffItemDataJson.Description);
        if (!(index == -1))
        {
          TakeoffItemDto takeoffItemDataReturnedFromTakeoffManagerTable = new TakeoffItemDto();
          takeoffItemDataReturnedFromTakeoffManagerTable.Description = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(index);
          takeoffItemDataReturnedFromTakeoffManagerTable.ItemType = _takeoffManagerTablePage.ReturnItemTypeSelectedByIndex(index);
          takeoffItemDataReturnedFromTakeoffManagerTable.Should().BeEquivalentTo(_takeoffItemDataJson);
        }
        else
        {
          throw new Exception($"Added Takeoff Item not found in the Takeoff Manager Table");
        }
      }
    }

    [When(@"the estimator clicks the Cancel button")]
    public void WhenTheEstimatorClicksTheCancelButton()
    {
      _newTakeoffItemSidePanelPage.ClickCancelButton();
    }

    [When(@"the estimator clicks the close icon")]
    public void WhenTheEstimatorClicksTheCloseIcon()
    {
      _newTakeoffItemSidePanelPage.ClickCloseIcon();
    }


    [Then(@"the New Takeoff Item side panel should be closed")]
    public void ThenTheNewTakeoffItemSidePanelShouldBeClosed()
    {
      Assert.False(_newTakeoffItemSidePanelPage.IsSidePanelDisplayed());
    }

    [Then(@"the takeoff should be cancelled")]
    public void ThenTheTakeoffShouldBeCancelled()
    {
      if (_takeoffItemDataJson != null)
      {
        var takeoffItems = _takeoffManagerTablePage.ReturnListOfTakeoffItemDescription();
        Assert.DoesNotContain(_takeoffItemDataJson.Description, takeoffItems);
      }
    }
  }
}
