using Newtonsoft.Json;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.Toast;
using Xunit;

namespace vnui_e2e.Steps.QuantityTakeoff.DeleteTakeoffItem
{
  [Binding]
  public class DeleteTakeoffItemStepDefinitions
  {
    private ScenarioContext _scenarioContext;
    private TakeoffHelper _takeoffHelper;
    private TakeoffItemDto _takeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithManuallyEnteredQuantityValues/NewTakeoffItemData.json"));
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ToastMessage _toastMessages = JsonConvert.DeserializeObject<ToastMessage>(File.ReadAllText(@"../../../TestData/Toast/ToastMessages.json"));

    public DeleteTakeoffItemStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage,
      ScenarioContext scenarioContext,
      TakeoffHelper takeoffHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _scenarioContext = scenarioContext;
      _takeoffHelper = takeoffHelper;
    }

    [Given(@"the estimator has added a Window based Takeoff Item with manually entered quantity values")]
    public void GivenTheEstimatorHasAddedAWindowBasedTakeoffItemWithManuallyEnteredQuantityValues()
    {
      if (_takeoffItemDataJson != null)
      {
        _takeoffHelper.AddNewTakeoffItem(_takeoffItemDataJson);
      }
    }

    [Then(@"the delete confirmation toast should be displayed")]
    public void ThenTheDeleteConfirmationToastShouldBeDisplayed()
    {
      _takeoffManagerTablePage.WaitForVisibilityOfToastMessage();
      if (_takeoffItemDataJson != null)
      {
        Assert.Equal(_toastMessages.TakeoffItemDelete, _takeoffManagerTablePage.ReturnToastMessage());
      }
      _takeoffManagerTablePage.WaitForInvisibilityOfToastMessage();
    }

    [Then(@"the Takeoff Manager Table should not contain the deleted item")]
    public void ThenTheTakeoffManagerTableShouldNotContainTheDeletedItem()
    {
      Assert.DoesNotContain(_scenarioContext["takeoffItemDescription"], _takeoffManagerTablePage.ReturnListOfTakeoffItemDescription());
    }

    [When(@"clicks the delete button")]
    public void WhenClicksTheDeleteButton()
    {
      _takeoffManagerTablePage.ClickDeleteButton();
    }

    [When(@"the estimator selects an item in the Takeoff Manager Table")]
    public void WhenTheEstimatorSelectsAnItemInTheTakeoffManagerTable()
    {
      _scenarioContext["takeoffItemDescription"] = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(0);
      _takeoffManagerTablePage.SelectFirstItemInTheTakeoffManagerTable();
    }
  }
}
