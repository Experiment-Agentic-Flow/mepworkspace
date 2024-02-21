using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.quantityTakeoff.Configs;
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

    public HideOrShowColumnStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, TakeoffManagerTableHelper takeoffManagerTableHelper, Spinners spinner)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffManagerTableHelper = takeoffManagerTableHelper;
      _spinner = spinner;
    }

    [Then(@"the Count column should be removed from the current view")]
    public void ThenTheCountColumnShouldBeRemovedFromTheCurrentView()
    {
      Assert.DoesNotContain(TakeoffManagerGridColumnNames.Count, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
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
    }

    [When(@"the estimator clicks the Column Options button, and moves the Count field from the Visible list to the Hidden list")]
    public void WhenTheEstimatorClicksTheColumnOptionsButtonAndMovesTheCountFieldFromTheVisibleListToTheHiddenList()
    {
      _takeoffManagerTablePage.ClickColumnsOptionsButton();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _takeoffManagerTableHelper.MoveColumnFromVisibleListToHiddenList(TakeoffManagerGridColumnNames.Count);
    }
  }
}
