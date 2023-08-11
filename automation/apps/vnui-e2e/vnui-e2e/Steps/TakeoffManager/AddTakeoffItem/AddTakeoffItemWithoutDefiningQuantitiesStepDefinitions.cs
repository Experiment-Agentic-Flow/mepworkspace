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
    private WebDriverManager _driverManager;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private TakeoffHelper _takeoffHelper;
    private TakeoffItemDto? _takeoffItemDataJson;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    public AddTakeoffItemWithoutDefiningQuantitiesStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage, TakeoffHelper takeoffHelper, WebDriverManager driverManager)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _takeoffHelper = takeoffHelper;
      _driverManager = driverManager;

      _takeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/AddTakeoffItem/AddNewTakeoffItemData.json"));
    }

    [Then(@"the New Takeoff Item side panel should be closed")]
    public void ThenTheNewTakeoffItemSidePanelShouldBeClosed()
    {
      Assert.False(_newTakeoffItemSidePanelPage.IsSidePanelDisplayed());
    }

    [Then(@"the takeoff item should be added to the Takeoff Manager Table")]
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

    [Then(@"the takeoff should be cancelled")]
    public void ThenTheTakeoffShouldBeCancelled()
    {
      if (_takeoffItemDataJson != null)
      {
        var takeoffItems = _takeoffManagerTablePage.ReturnListOfTakeoffItemDescription();
        Assert.DoesNotContain(_takeoffItemDataJson.Description, takeoffItems);
      }
    }

    [Given(@"clicked the Add Takeoff button")]
    [When(@"clicks the Add Takeoff button")]
    public void WhenClicksTheAddTakeoffButton()
    {
      _takeoffHelper.ClickAddTakeoffButtonOnTheSidePanel();
    }

    [When(@"enters the takeoff item details")]
    [Given(@"the estimator has entered the takeoff item details")]
    public void WhenEntersTheTakeoffItemDetails()
    {
      if (_takeoffItemDataJson != null)
      {
        _takeoffHelper.EnterDetailsForTheNewTakeoffItem(_takeoffItemDataJson);
      }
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
  }
}
