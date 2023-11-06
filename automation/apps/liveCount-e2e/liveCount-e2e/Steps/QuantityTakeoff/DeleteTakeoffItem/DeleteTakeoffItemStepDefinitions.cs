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
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ToastMessage _toastMessages = JsonConvert.DeserializeObject<ToastMessage>(File.ReadAllText(@"TestData/Toast/ToastMessages.json"));

    public DeleteTakeoffItemStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
    }

    [Then(@"the delete confirmation toast should be displayed")]
    public void ThenTheDeleteConfirmationToastShouldBeDisplayed()
    {
      _takeoffManagerTablePage.WaitForVisibilityOfToastMessage();
      Assert.Equal(_toastMessages.TakeoffItemDelete, _takeoffManagerTablePage.ReturnToastMessage());
      _takeoffManagerTablePage.WaitForInvisibilityOfToastMessage();
    }

    [When(@"clicks the delete button")]
    public void WhenClicksTheDeleteButton()
    {
      _takeoffManagerTablePage.ClickDeleteButton();
    }

    [When(@"the estimator selects an item in the Takeoff Manager Table")]
    public void WhenTheEstimatorSelectsAnItemInTheTakeoffManagerTable()
    {
      _takeoffManagerTablePage.SelectFirstItemInTheTakeoffManagerTable();
    }
  }
}
