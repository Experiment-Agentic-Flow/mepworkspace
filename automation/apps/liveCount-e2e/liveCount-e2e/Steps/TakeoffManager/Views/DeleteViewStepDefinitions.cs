using liveCount_e2e.Pages.Toasts;
using liveCount_e2e.TestData.TakeoffManager.SelectAnnotation;
using liveCount_e2e.TestData.TakeoffManager.Views;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Pages;
using Newtonsoft.Json;
using System;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.TakeoffManager.Views
{
  [Binding]
  public class DeleteViewStepDefinitions
  {
    public string ViewName = "UserView " + id;
    private static Guid id = Guid.NewGuid();
    private Spinners _spinner;
    private TakeoffManagerTableHelper _takeoffManagerTableHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ToastsPage _toastsPage;
    private SystemViews systemViews = JsonConvert.DeserializeObject<SystemViews>(File.ReadAllText(@"../../../TestData/TakeoffManager/Views/SystemViews.json"));

    public DeleteViewStepDefinitions(
      TakeoffManagerTableHelper takeoffManagerTableHelper,
      TakeoffManagerTablePage takeoffManagerTablePage,
      ToastsPage toastsPage,
      Spinners spinner)
    {
      _takeoffManagerTableHelper = takeoffManagerTableHelper;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _toastsPage = toastsPage;
      _spinner = spinner;
    }

    [Given(@"removed the ItemType grouping from the default view, and saved it as a new view")]
    public void GivenRemovedTheItemTypeGroupingFromTheDefaultViewAndSavedItAsANewView()
    {
      _takeoffManagerTableHelper.RemoveItemTypeGrouping();
      _takeoffManagerTableHelper.SaveTheCurrentViewAsANewView(ViewName);
    }

    [Then(@"the default view is displayed, and the view is removed from the list of available views")]
    public void ThenTheDefaultViewIsDisplayedAndTheViewIsRemovedFromTheListOfAvailableViews()
    {
      Assert.Equal(systemViews.Default, _takeoffManagerTablePage.ReturnCurrentViewName());

      _takeoffManagerTablePage.ClickViewSelectorDropdown();
      _takeoffManagerTablePage.ExpandSystemViewsGroupInViewsSelectorDropdown();
      _takeoffManagerTablePage.ExpandMyViewsGroupInViewsSelectorDropdown();
      Assert.DoesNotContain(ViewName, _takeoffManagerTablePage.ReturnListOfViewOptionsFromViewSelectorDropdown());
    }

    [Then(@"the delete view confirmation toast is displayed")]
    public void ThenTheDeleteViewConfirmationToastIsDisplayed()
    {
      Assert.Equal($"Your view '{ViewName}' has been deleted.", _toastsPage.ReturnToastMessage());
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    [Then(@"the Delete View option is disabled")]
    public void ThenTheDeleteViewOptionIsDisabled()
    {
      Assert.False(_takeoffManagerTablePage.IsDeleteViewOptionEnabled());
    }

    [When(@"clicks the Delete View button on the confirmation dialog")]
    public void WhenClicksTheDeleteViewButtonOnTheConfirmationDialog()
    {
      _takeoffManagerTablePage.ClickDeleteViewButtonInConfirmationDialog();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
    }

    [When(@"the estimator clicks the View Options button")]
    public void WhenTheEstimatorClicksTheViewOptionsButton()
    {
      _takeoffManagerTablePage.ClickViewOptionsButton();
    }

    [When(@"the estimator clicks the View Options button, and selects the Delete View option")]
    public void WhenTheEstimatorClicksTheViewOptionsButtonAndSelectsTheDeleteViewOption()
    {
      _takeoffManagerTablePage.ClickViewOptionsButton();
      _takeoffManagerTablePage.SelectDeleteViewFromViewOptionsMenu();
    }
  }
}
