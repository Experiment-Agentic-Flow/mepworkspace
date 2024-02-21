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

namespace liveCount_e2e
{
  [Binding]
  public class SaveChangesStepDefinitions
  {
    private Spinners _spinner;
    private TakeoffManagerTableHelper _takeoffManagerTableHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ToastsPage _toastsPage;
    private TakeoffManagerGridColumnNames TakeoffManagerGridColumnNames = JsonConvert.DeserializeObject<TakeoffManagerGridColumnNames>(File.ReadAllText(@"TestData/TakeoffManager/TakeoffManagerGridColumns/TakeoffManagerGridColumnNames.json"));

    public SaveChangesStepDefinitions(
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

    [Then(@"the confirmation message stating that the changes have been saved is displayed, and the Count column is hidden from the user-defined view")]
    public void ThenTheConfirmationMessageStatingThatTheChangesHaveBeenSavedIsDisplayedAndTheCountColumnIsHiddenFromTheUser_DefinedView()
    {
      Assert.Equal($"Changes have been saved to \"{_takeoffManagerTablePage.ReturnCurrentViewName()}\" view.", _toastsPage.ReturnToastMessage());
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.DoesNotContain(TakeoffManagerGridColumnNames.Count, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
      _takeoffManagerTableHelper.DeleteTheCurrentView();
    }
  }
}
