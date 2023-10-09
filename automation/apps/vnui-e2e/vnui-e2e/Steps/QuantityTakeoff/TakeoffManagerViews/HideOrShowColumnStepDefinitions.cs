using Newtonsoft.Json;
using System;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.ItemTypesAndQuantities;
using vnui_e2e.TestData.TakeoffManagerGridColumns;
using Xunit;

namespace vnui_e2e.Steps.QuantityTakeoff.TakeoffManagerViews
{
  [Binding]
  public class HideOrShowColumnStepDefinitions
  {
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffHelper _takeoffHelper;
    private QuantityHTMLAttributeMappings quantities = JsonConvert.DeserializeObject<QuantityHTMLAttributeMappings>(File.ReadAllText(@"../../../TestData/ItemTypesAndQuantities/QuantityHTMLAttributeMappings.json"));
    private TakeoffManagerGridColumnNames takeoffManagerGridColumnNames = JsonConvert.DeserializeObject<TakeoffManagerGridColumnNames>(File.ReadAllText(@"../../../TestData/TakeoffManagerGridColumns/TakeoffManagerGridColumnNames.json"));

    public HideOrShowColumnStepDefinitions(TakeoffManagerTablePage takeoffManagerTablePage, TakeoffHelper takeoffHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffHelper = takeoffHelper;
    }

    [Given(@"selected Default view from the View Selector dropdown menu")]
    public void GivenSelectedDefaultViewFromTheViewSelectorDropdownMenu()
    {
      _takeoffManagerTablePage.SelectDefaultViewFromViewSelectorDropdown();
    }

    [When(@"the estimator unchecks the checkbox for the Count column in the column picker menu")]
    public void WhenTheEstimatorUnchecksTheCheckboxForTheCountColumnInTheColumnPickerMenu()
    {
      _takeoffHelper.SetColumnCheckboxStateInColumnPicker(quantities.Count);
    }

    [Then(@"the Count column should be removed from the current view")]
    public void ThenTheCountColumnShouldBeRemovedFromTheCurrentView()
    {
      Assert.DoesNotContain(takeoffManagerGridColumnNames.Count, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }
  }
}
