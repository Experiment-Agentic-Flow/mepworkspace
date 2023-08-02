using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core;
using System;
using TechTalk.SpecFlow;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.Helper.TakeoffManager;
using Xunit.Sdk;

namespace vnui_e2e.Steps.TakeoffManager.DeleteTakeoffItem
{
  [Binding]
  public class DeleteTakeoffItemWithoutQuantitiesLinkedToAnnotationStepDefinitions
  {
    private ActionsHelper _actionsHelper;
    private WebDriverManager _webDriverManager;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffManagerTableHelper _takeoffManagerTableHelper;
    private TakeoffItemDto _takeoffItemDataProvided;
    private Spinners _spinners;
    private WaitHelper _waitHelper;

    public DeleteTakeoffItemWithoutQuantitiesLinkedToAnnotationStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, TakeoffManagerTablePage takeoffManagerTablePage, TakeoffItemDto takeoffItemDataProvided, Spinners spinners, TakeoffManagerTableHelper takeoffManagerTableHelper, WaitHelper waitHelper)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _spinners = spinners;
      _takeoffManagerTableHelper = takeoffManagerTableHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator selects the item in the Takeoff Manager Table and click on delete icon")]
    public void WhenTheEstimatorSelectsTheItemInTheTakeoffManagerTableAndClickOnDeleteIcon()
    {
     // _waitHelper.PowerNap("large");
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _takeoffManagerTableHelper.DeleteItemFromTakeoffManagerTable(0);
    }

    [Then(@"the item is deleted from the Takeoff Manager Table")]
    public void ThenTheItemIsDeletedFromTheTakeoffManagerTable()
    {
      throw new PendingStepException();
    }

    [Then(@"the Takeoff Manager Table does not contain the item")]
    public void ThenTheTakeoffManagerTableDoesNotContainTheItem()
    {
      throw new PendingStepException();
    }
  }
}
