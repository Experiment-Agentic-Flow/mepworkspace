using liveCount_e2e.Pages.Toasts;
using liveCount_e2e.TestData.TakeoffManager.Views;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Helper;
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
  public class SaveAsStepDefinitions
  {
    public string ViewName = "UserView " + id;
    private static Guid id = Guid.NewGuid();
    private Spinners _spinner;
    private TakeoffManagerTableHelper _takeoffManagerTableHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ToastsPage _toastsPage;
    private TakeoffManagerGridColumnNames TakeoffManagerGridColumnNames = JsonConvert.DeserializeObject<TakeoffManagerGridColumnNames>(File.ReadAllText(@"TestData/TakeoffManager/TakeoffManagerGridColumns/TakeoffManagerGridColumnNames.json"));

    public SaveAsStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage,
      TakeoffManagerTableHelper takeoffManagerTableHelper,
      Spinners spinner,
      ToastsPage toastsPage)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffManagerTableHelper = takeoffManagerTableHelper;
      _spinner = spinner;
      _toastsPage = toastsPage;
    }

    [Given(@"hidden the Count column from the Default view")]
    public void GivenHiddenTheCountColumnFromTheDefaultView()
    {
      _takeoffManagerTableHelper.HideColumnFromTheCurrentView(TakeoffManagerGridColumnNames.Count);
    }

    [Then(@"the Count column is still hidden from the Default view")]
    public void ThenTheCountColumnIsStillHiddenFromTheDefaultView()
    {
      Assert.DoesNotContain(TakeoffManagerGridColumnNames.Count, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }

    [Then(@"the Edited text is displayed next to the Default view in the View Selector dropdown")]
    public void ThenTheEditedTextIsDisplayedNextToTheDefaultViewInTheViewSelectorDropdown()
    {
      Assert.True(_takeoffManagerTablePage.IsEditedTagDisplayed());
    }

    [Then(@"the newly created view is selected in the View Selector dropdown, and the Count column is hidden")]
    public void ThenTheNewlyCreatedViewIsSelectedInTheViewSelectorDropdownAndTheCountColumnIsHidden()
    {
      Assert.Equal(ViewName, _takeoffManagerTablePage.ReturnCurrentViewName());
      Assert.DoesNotContain(TakeoffManagerGridColumnNames.Count, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
      _takeoffManagerTableHelper.DeleteTheCurrentView();
    }

    [Then(@"the new view is not created and is not available in the list of available views")]
    public void ThenTheNewViewIsNotCreatedAndIsNotAvailableInTheListOfAvailableViews()
    {
      _takeoffManagerTablePage.ClickViewSelectorDropdown();
      _takeoffManagerTablePage.ExpandSystemViewsGroupInViewsSelectorDropdown();
      _takeoffManagerTablePage.ExpandMyViewsGroupInViewsSelectorDropdown();
      Assert.DoesNotContain(ViewName, _takeoffManagerTablePage.ReturnListOfViewOptionsFromViewSelectorDropdown());
    }

    [Then(@"the Save As option is disabled")]
    public void ThenTheSaveAsOptionIsDisabled()
    {
      Assert.False(_takeoffManagerTablePage.IsSaveViewOptionEnabled());
    }

    [Then(@"the Save Changes option is disabled")]
    public void ThenTheSaveChangesOptionIsDisabled()
    {
      Assert.False(_takeoffManagerTablePage.IsSaveChangesOptionEnabled());
    }

    [Then(@"the view creation success toast is displayed, and the new view is available in the My Views list")]
    public void ThenTheViewCreationSuccessToastIsDisplayedAndTheNewViewIsAvailableInTheMyViewsList()
    {
      Assert.Equal($"Your view \"{ViewName}\" has been saved.", _toastsPage.ReturnToastMessage());
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _takeoffManagerTablePage.ClickViewSelectorDropdown();
      _takeoffManagerTablePage.ExpandMyViewsGroupInViewsSelectorDropdown();
      Assert.Contains(ViewName, _takeoffManagerTablePage.ReturnListOfViewOptionsFromMyViewsGroup());
    }

    [Then(@"the view changes are saved, and the view changes success toast is displayed")]
    public void ThenTheViewChangesAreSavedAndTheViewChangesSuccessToastIsDisplayed()
    {
      // Instead of retrieving the view name from the page, we can use the ViewName variable that was set in the WhenEntersANameForTheNewViewAndClicksTheSaveViewButtonInTheSaveNewViewDialog method
      Assert.Equal($"Changes have been saved to \"{_takeoffManagerTablePage.ReturnCurrentViewName()}\" view.", _toastsPage.ReturnToastMessage());
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.DoesNotContain(TakeoffManagerGridColumnNames.Count, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
      _takeoffManagerTableHelper.DeleteTheCurrentView();
    }

    [When(@"enters a name for the new view, and clicks the Cancel button in the Save New View dialog")]
    public void WhenEntersANameForTheNewViewAndClicksTheCancelButtonInTheSaveNewViewDialog()
    {
      _takeoffManagerTablePage.EnterViewNameInSaveAsPopup(ViewName);
      _takeoffManagerTablePage.ClickCancelButtonInSaveAsPopup();
    }

    [When(@"enters a name for the new view, and clicks the Save View button in the Save New View dialog")]
    public void WhenEntersANameForTheNewViewAndClicksTheSaveViewButtonInTheSaveNewViewDialog()
    {
      _takeoffManagerTablePage.EnterViewNameInSaveAsPopup(ViewName);
      _takeoffManagerTablePage.ClickSaveViewButtonInSaveAsPopup();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
    }

    [When(@"the estimator clicks the View Options button, and selects the Save As option")]
    public void WhenTheEstimatorClicksTheViewOptionsButtonAndSelectsTheSaveAsOption()
    {
      _takeoffManagerTablePage.ClickViewOptionsButton();
      _takeoffManagerTablePage.SelectSaveAsFromViewOptionsMenu();
    }

    [When(@"the estimator clicks the View Options button, and selects the Save Changes option")]
    public void WhenTheEstimatorClicksTheViewOptionsButtonAndSelectsTheSaveChangesOption()
    {
      _takeoffManagerTablePage.ClickViewOptionsButton();
      _takeoffManagerTablePage.SelectSaveChangesFromViewOptionsMenu();
    }
  }
}
