using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using MEP.automation.quantityTakeoff.TestData.Toast;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.QuantityTakeoff.DeleteTakeoffItem
{
  [Binding]
  public class DeleteTakeoffItemStepDefinitions
  {
    private ScenarioContext _scenarioContext;
    private TakeoffItemDto _takeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithManuallyEnteredQuantityValues/NewTakeoffItemData.json"));
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ToastMessage _toastMessages = JsonConvert.DeserializeObject<ToastMessage>(File.ReadAllText(@"../../../TestData/Toast/ToastMessages.json"));

    public DeleteTakeoffItemStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage,
      ScenarioContext scenarioContext)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _scenarioContext = scenarioContext;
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
