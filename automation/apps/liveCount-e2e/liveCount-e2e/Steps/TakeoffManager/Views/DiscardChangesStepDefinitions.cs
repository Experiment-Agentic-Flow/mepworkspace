using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Pages;
using Newtonsoft.Json;
using System;
using System.IO;
using TechTalk.SpecFlow;
using vnui_e2e.TestData.TakeoffManagerGridColumns;
using Xunit;

namespace liveCount_e2e.Steps.TakeoffManager.Views
{
  [Binding]
  public class DiscardChangesStepDefinitions
  {
    private Spinners _spinner;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WaitHelper _waitHelper;
    private TakeoffManagerGridColumnNames TakeoffManagerGridColumnNames = JsonConvert.DeserializeObject<TakeoffManagerGridColumnNames>(File.ReadAllText(@"TestData/TakeoffManager/TakeoffManagerGridColumns/TakeoffManagerGridColumnNames.json"));

    public DiscardChangesStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage,
      Spinners spinners,
      WaitHelper waitHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _spinner = spinners;
      _waitHelper = waitHelper;
    }

    [Then(@"the Item Type column is visible in the Default view")]
    public void ThenTheItemTypeColumnIsVisibleInTheDefaultView()
    {
      Assert.Contains(TakeoffManagerGridColumnNames.ItemType, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }

    [Then(@"the Edited text is not visible next to the current view name listed in the View Selector dropdown menu")]
    public void ThenTheEditedTextIsNotVisibleNextToTheCurrentViewNameListedInTheViewSelectorDropdownMenu()
    {
      _takeoffManagerTablePage.ClickViewSelectorDropdown();
      _takeoffManagerTablePage.ExpandSystemViewsGroupInViewsSelectorDropdown();
      Assert.DoesNotContain("Edited", _takeoffManagerTablePage.ReturnViewSelectorMenuOptionText(0));
    }

    [Then(@"the Edited text is not visible next to the view name in the View Selector dropdown")]
    public void ThenTheEditedTextIsNotVisibleNextToTheViewNameInTheViewSelectorDropdown()
    {
      Assert.DoesNotContain("Edited", _takeoffManagerTablePage.ReturnViewSelectorDropdownValue());
    }

    [Then(@"the Edited text remains visible next to the current view name listed in the View Selector dropdown menu")]
    public void ThenTheEditedTextRemainsVisibleNextToTheCurrentViewNameListedInTheViewSelectorDropdownMenu()
    {
      _takeoffManagerTablePage.ClickViewSelectorDropdown();
      _takeoffManagerTablePage.ExpandSystemViewsGroupInViewsSelectorDropdown();
      Assert.Contains("Edited", _takeoffManagerTablePage.ReturnViewSelectorMenuOptionText(0));
    }

    [When(@"clicks the Cancel button in the confirmation dialog")]
    public void WhenClicksTheCancelButtonInTheConfirmationDialog()
    {
      _takeoffManagerTablePage.ClickCancelButtonInDiscardChangesPopup();
    }

    [When(@"clicks the Discard Changes button in the confirmation dialog")]
    public void WhenClicksTheDiscardChangesButtonInTheConfirmationDialog()
    {
      _takeoffManagerTablePage.ClickDiscardChangesButtonInDiscardChangesPopup();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    [When(@"the estimator clicks the View Options button, and selects the Discard Changes button")]
    public void WhenTheEstimatorClicksTheViewOptionsButtonAndSelectsTheDiscardChangesButton()
    {
      //_waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.ClickViewOptionsButton();
      //_waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.SelectDiscardChangesFromViewOptionsMenu();
    }
  }
}
