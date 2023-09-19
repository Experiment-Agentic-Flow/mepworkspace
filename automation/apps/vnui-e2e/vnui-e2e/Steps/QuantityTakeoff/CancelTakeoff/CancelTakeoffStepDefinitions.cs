using MEP.automation.core;
using Newtonsoft.Json;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using Xunit;

namespace vnui_e2e.Steps.QuantityTakeoff.CancelTakeoff
{
  [Binding]
  public class CancelTakeoffStepDefinitions
  {
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private TakeoffItemDto? _takeoffItemDataJson;
    private TakeoffManagerTablePage _takeoffManagerTablePage;

    public CancelTakeoffStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage, TakeoffHelper takeoffHelper, WebDriverManager driverManager)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;

      _takeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithManuallyEnteredQuantityValues/NewTakeoffItemData.json"));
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
