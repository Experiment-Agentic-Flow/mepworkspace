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


namespace liveCount_e2e.Steps.TakeoffManager.Views
{
  [Binding]
  public class HideOrShowColumnStepDefinitions
  {
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffManagerTableHelper _takeoffManagerTableHelper;
    private Spinners _spinner;
    private TakeoffManagerGridColumnNames TakeoffManagerGridColumnNames = JsonConvert.DeserializeObject<TakeoffManagerGridColumnNames>(File.ReadAllText(@"TestData/TakeoffManager/TakeoffManagerGridColumns/TakeoffManagerGridColumnNames.json"));
    public HideOrShowColumnStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, TakeoffManagerTableHelper takeoffManagerTableHelper, Spinners spinner)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffManagerTableHelper = takeoffManagerTableHelper;
      _spinner = spinner;
    }

    [Given(@"moves the desired column from the visible list to the hidden list")]
    public void GivenMovesTheDesiredColumnFromTheVisibleListToTheHiddenList()
    {
      _takeoffManagerTableHelper.MoveColumnFromVisibleListToHiddenList(TakeoffManagerGridColumnNames.Count);
    }

    [Given(@"the estimator clicks on the Column options")]
    public void GivenTheEstimatorClicksOnTheColumnOptions()
    {
      _takeoffManagerTablePage.ClickColumnsOptionsButton();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    [Then(@"the moved column should be hidden from the current view")]
    public void ThenTheMovedColumnShouldBeHiddenFromTheCurrentView()
    {
      Assert.DoesNotContain(TakeoffManagerGridColumnNames.Count, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }

    [When(@"applies the changes by clicking on the Apply Changes button")]
    public void WhenAppliesTheChangesByClickingOnTheApplyChangesButton()
    {
      _takeoffManagerTablePage.ClickColumnsOptionsApplyChangesButton();
    }
  }
}
