using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.QuantityTakeoff.CancelTakeoff
{
  [Binding]
  public class CancelTakeoffStepDefinitions
  {
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private TakeoffItemDto? _takeoffItemDataJson;
    private TakeoffManagerTablePage _takeoffManagerTablePage;

    public CancelTakeoffStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;

      _takeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithManuallyEnteredQuantityValues/NewTakeoffItemData.json"));
    }

    [Then(@"the New Takeoff Item side panel should be closed")]
    public void ThenTheNewTakeoffItemSidePanelShouldBeClosed()
    {
      Assert.False(_addTakeoffItemSidePanelPage.IsSidePanelDisplayed());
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

    [When(@"the estimator clicks the Cancel button")]
    public void WhenTheEstimatorClicksTheCancelButton()
    {
      _addTakeoffItemSidePanelPage.ClickCancelButton();
    }

    [When(@"the estimator clicks the close icon")]
    public void WhenTheEstimatorClicksTheCloseIcon()
    {
      _addTakeoffItemSidePanelPage.ClickCloseIcon();
    }
  }
}
