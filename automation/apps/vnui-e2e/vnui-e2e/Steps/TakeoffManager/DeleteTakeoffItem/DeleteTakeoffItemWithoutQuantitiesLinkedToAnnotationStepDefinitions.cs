using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using TechTalk.SpecFlow;
using vnui_e2e.Pages.TakeoffManager;
using Xunit;

namespace vnui_e2e.Steps.TakeoffManager.DeleteTakeoffItem
{
  [Binding]
  public class DeleteTakeoffItemWithoutQuantitiesLinkedToAnnotationStepDefinitions
  {
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;
    private ScenarioContext _scenarioContext;

    public DeleteTakeoffItemWithoutQuantitiesLinkedToAnnotationStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, Spinners spinners, WaitHelper waitHelper, ScenarioContext scenarioContext)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _spinners = spinners;
      _waitHelper = waitHelper;
      _scenarioContext = scenarioContext;
    }

    [When(@"the estimator selects the item in the Takeoff Manager Table and click on delete icon")]
    public void WhenTheEstimatorSelectsTheItemInTheTakeoffManagerTableAndClickOnDeleteIcon()
    {
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _scenarioContext["takeoffItemName"] = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(0);
      _takeoffManagerTablePage.ClickTakeoffItemRow();
      _takeoffManagerTablePage.ClickDeleteButton();
    }

    [Then(@"the item is deleted from the Takeoff Manager Table with a success toast message")]
    public void ThenTheItemIsDeletedFromTheTakeoffManagerTable()
    {
      _takeoffManagerTablePage.WaitForGreenToastMessageToBeVisible();
    }

    [Then(@"the Takeoff Manager Table does not contain the item")]
    public void ThenTheTakeoffManagerTableDoesNotContainTheItem()
    {
      _waitHelper.PowerNap("large");
      Assert.DoesNotContain(_scenarioContext["takeoffItemName"], _takeoffManagerTablePage.ReturnListOfTakeoffItemDescription());
    }
  }
}
