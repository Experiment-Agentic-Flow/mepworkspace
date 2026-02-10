using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Pages;
using Newtonsoft.Json;
using System;
using System.IO;
using System.Runtime.CompilerServices;
using System.Threading;
using TechTalk.SpecFlow;
using vnui_e2e.TestData.TakeoffManagerGridColumns;
using Xunit;
using Xunit.Sdk;

namespace liveCount_e2e.Steps.TakeoffManager.Views
{
  [Binding]
  public class HideOrShowColumnStepDefinitions
  {
    private Spinners _spinner;
    private TakeoffManagerTableHelper _takeoffManagerTableHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WaitHelper _waitHelper;
    private TakeoffManagerGridColumnNames TakeoffManagerGridColumnNames = JsonConvert.DeserializeObject<TakeoffManagerGridColumnNames>(File.ReadAllText(@"TestData/TakeoffManager/TakeoffManagerGridColumns/TakeoffManagerGridColumnNames.json"));

    public HideOrShowColumnStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, TakeoffManagerTableHelper takeoffManagerTableHelper, Spinners spinner, WaitHelper waitHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffManagerTableHelper = takeoffManagerTableHelper;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    [Then(@"the ItemType column should be removed from the current view")]
    public void ThenTheItemTypeColumnShouldBeRemovedFromTheCurrentView()
    {
      //_waitHelper.PowerNap("xlarge");
      Assert.DoesNotContain(TakeoffManagerGridColumnNames.ItemType, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }

    [Then(@"the current view should turn to Edited state")]
    [Then(@"the Edited text remains visible next to the view name in the View Selector dropdown")]
    public void ThenTheCurrentViewShouldTurnToEditedState()
    {
      Assert.Contains("Edited", _takeoffManagerTablePage.ReturnViewSelectorDropdownValue());
    }

    [When(@"clicks the Apply Changes button")]
    public void WhenClicksTheApplyChangesButton()
    {
      _takeoffManagerTablePage.ClickApplyChangesButtonColumnOptionsModal();
      //_waitHelper.PowerNap("xlarge");
    }

    [When(@"the estimator clicks the Column Options button, and moves the ItemType field from the Visible list to the Hidden list")]
    public void WhenTheEstimatorClicksTheColumnOptionsButtonAndMovesTheItemTypeFieldFromTheVisibleListToTheHiddenList()
    {
      _takeoffManagerTablePage.ClickColumnsOptionsButton();
      //_waitHelper.PowerNap("medium");
      _takeoffManagerTableHelper.MoveColumnFromVisibleListToHiddenList(TakeoffManagerGridColumnNames.ItemType);
    }
  }
}
