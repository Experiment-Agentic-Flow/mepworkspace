using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Pages;
using System;
using TechTalk.SpecFlow;

namespace liveCount_e2e
{
    [Binding]
    public class AddTakeoffItemSidePanelStepDefinitions
    {
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;

    public AddTakeoffItemSidePanelStepDefinitions(AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage)
    {
      this._addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
    }

        [When(@"the estimator attempts to click the Item Type dropdown")]
        public void WhenTheEstimatorAttemptsToClickTheItemTypeDropdown()
        {
          _addTakeoffItemSidePanelPage.ClickItemTypeComboBox();
        }
    }
}
