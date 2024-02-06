using liveCount_e2e.Helper;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Pages;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using Xunit;

namespace liveCount_e2e.Steps.TakeoffManager.AddTakeoffItemSidePanel
{
  [Binding]
  public class AddTakeoffItemSidePanelStepDefinitions
  {
    private readonly bool _isMetric;
    private AddTakeoffItemSidePanelHelper _addTakeoffItemSidePanelHelper;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private TakeoffManagerHelper _takeoffManagerHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private QuantitiesDerivedFromAnnotations quantitiesDerivedFromAnnotations = JsonConvert.DeserializeObject<QuantitiesDerivedFromAnnotations>(File.ReadAllText(@"../../../TestData/TakeoffManager/AddTakeoff/ManualTakeoffWithLinkedQuantities/QuantitiesDerivedFromAnnotations.json"));

    public AddTakeoffItemSidePanelStepDefinitions(
      AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage,
      AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper,
      TakeoffManagerTablePage takeoffManagerTablePage,
      TakeoffManagerHelper takeoffManagerHelper,
      ScenarioContext scenarioContext)
    {
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffManagerHelper = takeoffManagerHelper;
      _isMetric = scenarioContext.IsMetric();
    }

    [Then(@"the Count quantity cell for the added Takeoff Item should be empty")]
    public void ThenTheCountQuantityCellForTheAddedTakeoffItemShouldBeEmpty()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      Assert.Equal("", _takeoffManagerTablePage.GetGridCellValueByIndex(Quantity.count.ToString(), 0));
    }

    [Then(@"the Count quantity field should be disabled for editing")]
    public void ThenTheCountQuantityFieldShouldBeDisabledForEditing()
    {
      Assert.False(_addTakeoffItemSidePanelHelper.IsQuantityFieldEnabled(Quantity.count));
    }

    [Then(@"the estimator shouldn't be able to change the Item Type in the New Takeoff Item side panel")]
    public void ThenTheEstimatorShouldntBeAbleToChangeTheItemTypeInTheNewTakeoffItemSidePanel()
    {
      Assert.False(_addTakeoffItemSidePanelPage.IsItemTypeComboBoxEnabled());
    }

    [Then(@"the value entered in the Count quantity field should be overridden by the value of the linked annotation")]
    public void ThenTheValueEnteredInTheCountQuantityFieldShouldBeOverriddenByTheValueOfTheLinkedAnnotation()
    {
      Assert.Equal
      (quantitiesDerivedFromAnnotations.Quantities[ItemType.Window][_isMetric ? UnitOfMeasure.Metric : UnitOfMeasure.Imperial][Quantity.count],
      decimal.Parse(_addTakeoffItemSidePanelHelper.GetQuantityFieldValue(Quantity.count)));
    }

    [When(@"clicks the Add Takeoff button in the Add Takeoff Item side panel")]
    public void WhenClicksTheAddTakeoffButtonInTheAddTakeoffItemSidePanel()
    {
      _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
    }

    [When(@"the estimator clicks the Clear icon in the Count quantity field")]
    public void WhenTheEstimatorClicksTheClearIconInTheCountQuantityField()
    {
      _addTakeoffItemSidePanelHelper.ClearQuantityField(Quantity.count);
    }

    [When(@"the estimator links the Count quantity to an annotation")]
    public void WhenTheEstimatorLinksTheCountQuantityToAnAnnotation()
    {
      _takeoffManagerHelper.LinkQuantityToAnnotationOnCanvas(Quantity.count);
    }
  }
}
