using hcui_e2e.Helpers.SearchReplace;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.SearchAndReplaceSteps
{
  [Binding]
  public class SearchAndReplaceNAMechSteps
  {
    private string _scenarioRegionIndustry;
    private ScenarioContext _scenarioContext;
    private SearchReplaceHelper _searchReplaceHelper;
    private List<EstimateLineItemData> searchReplaceMultipleInstanceItemsList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceMultipleInstance.json"));
    private EstimateLineItemData naMechCountBasedTradeServiceItem1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[24];
    private EstimateLineItemData naMechLengthBasedTradeServiceItem1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[25];
    public SearchAndReplaceNAMechSteps(ScenarioContext scenarioContext, SearchReplaceHelper searchReplaceHelper)
    {
      _scenarioContext = scenarioContext;
      _searchReplaceHelper = searchReplaceHelper;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    // When steps to replace multiple instance NA Mech trade service items with another trade service item
    [When(@"the estimator choose to replace multiple instance NA Mech Trade service item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceNAMechTradeServiceItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, naMechCountBasedTradeServiceItem1, true);
    }

    [When(@"the estimator choose to replace multiple instance NA Mech Trade service item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceNAMechTradeServiceItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, naMechLengthBasedTradeServiceItem1, true);
    }

    // Then steps to verify multiple instance of trade service item replaced with another trade service item
    [Then(@"the multiple instance NA Mech count based Trade service item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceNAMechCountBasedTradeServiceItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[28], searchReplaceMultipleInstanceItemsList[28] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance NA Mech count based Trade service item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceNAMechCountBasedTradeServiceItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsLBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[29], searchReplaceMultipleInstanceItemsList[29] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsLBTradeServiceItemList);
    }

    [Then(@"the multiple instance NA Mech length based Trade service item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceNAMechLengthBasedTradeServiceItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbTradeServiceItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[30], searchReplaceMultipleInstanceItemsList[30] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance NA Mech length based Trade service item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceNAMechLengthBasedTradeServiceItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbTradeServiceItemsReplacedAsLBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[31], searchReplaceMultipleInstanceItemsList[31] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemsReplacedAsLBTradeServiceItemList);
    }
  }
}
