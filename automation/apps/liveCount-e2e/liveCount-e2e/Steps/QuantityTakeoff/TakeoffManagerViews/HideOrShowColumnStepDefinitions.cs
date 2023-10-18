using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Pages;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;
using vnui_e2e.TestData.TakeoffManagerGridColumns;
using Xunit;

namespace liveCount_e2e.Steps.QuantityTakeoff.TakeoffManagerViews
{
  [Binding]
  public class HideOrShowColumnStepDefinitions
  {
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffManagerTableHelper _takeoffManagerTableHelper;
    private Quantity quantities = JsonConvert.DeserializeObject<Quantity>(File.ReadAllText(@"../../../TestData/ItemTypesAndQuantities/Quantities.json"));
    private TakeoffManagerGridColumnNames takeoffManagerGridColumnNames = JsonConvert.DeserializeObject<TakeoffManagerGridColumnNames>(File.ReadAllText(@"../../../TestData/TakeoffManagerGridColumns/TakeoffManagerGridColumnNames.json"));

    public HideOrShowColumnStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, TakeoffManagerTableHelper takeoffManagerTableHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffManagerTableHelper = takeoffManagerTableHelper;
    }

    [Given(@"selected Default view from the View Selector dropdown menu")]
    public void GivenSelectedDefaultViewFromTheViewSelectorDropdownMenu()
    {
      _takeoffManagerTablePage.SelectDefaultViewFromViewSelectorDropdown();
    }

    [When(@"the estimator unchecks the checkbox for the Count column in the column picker menu")]
    public void WhenTheEstimatorUnchecksTheCheckboxForTheCountColumnInTheColumnPickerMenu()
    {
      _takeoffManagerTableHelper.SetColumnCheckboxStateInColumnPicker(Quantity.count.ToString());
    }

    [Then(@"the Count column should be removed from the current view")]
    public void ThenTheCountColumnShouldBeRemovedFromTheCurrentView()
    {
      Assert.DoesNotContain(takeoffManagerGridColumnNames.Count, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }
  }
}
