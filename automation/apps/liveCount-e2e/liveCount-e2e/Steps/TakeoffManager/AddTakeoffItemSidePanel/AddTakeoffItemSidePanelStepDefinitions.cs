using MEP.automation.quantityTakeoff.Pages;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.TakeoffManager.AddTakeoffItemSidePanel
{
  [Binding]
  public class AddTakeoffItemSidePanelStepDefinitions
  {
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;

    public AddTakeoffItemSidePanelStepDefinitions(AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage)
    {
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
    }

    [Then(@"the estimator shouldn't be able to change the Item Type in the New Takeoff Item side panel")]
    public void ThenTheEstimatorShouldntBeAbleToChangeTheItemTypeInTheNewTakeoffItemSidePanel()
    {
      Assert.False(_addTakeoffItemSidePanelPage.IsItemTypeComboBoxEnabled());
    }
  }
}
