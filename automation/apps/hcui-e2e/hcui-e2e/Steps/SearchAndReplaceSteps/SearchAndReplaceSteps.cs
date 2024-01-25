using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Helpers.SearchReplace;
using hcui_e2e.Pages.AuditTrail;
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
  public class SearchAndReplaceSteps
  {
    private string _scenarioRegionIndustry;
    private int itemToReplaceindex = 0;
    private int lineItemRowindex = 0;
    private AuditTrailPage _auditTrailPage;
    private CommonHelper _commonHelper;
    private CustomItemHelper _customItemHelper;
    private ScenarioContext _scenarioContext;
    private SearchReplaceHelper _searchReplaceHelper;

    private List<EstimateLineItemData> customItemDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private List<EstimateLineItemData> searchReplaceMultipleInstanceItemsList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceMultipleInstance.json"));
    private List<EstimateLineItemData> searchReplaceSingleInstanceItemsList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"));

    private List<EstimateLineItemData> contentSearchData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));

    private EstimateLineItemData _countBasedCustomItem1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private EstimateLineItemData _countBasedCustomItem2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[4];
    private EstimateLineItemData _lengthBasedCustomItem1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private EstimateLineItemData _lengthBasedCustomItem2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[3];

    private EstimateLineItemData naElecCountBasedTradeServiceItem1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private EstimateLineItemData naElecLengthBasedTradeServiceItem1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private EstimateLineItemData naElecCountBasedTradeServiceItem2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[19];
    private EstimateLineItemData naElecLengthBasedTradeServiceItem2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[20];
    private EstimateLineItemData naElecCountBasedTradeServiceItem3 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[21];

    private EstimateLineItemData naElecCountBasedItemLibraryItem1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private EstimateLineItemData naElecLengthBasedItemLibraryItem1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private EstimateLineItemData naElecCountBasedItemLibraryItem2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[4];
    private EstimateLineItemData naElecLengthBasedItemLibraryItem2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[6];
    private EstimateLineItemData naElecEmptySizeItemLibraryItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[7];

    public SearchAndReplaceSteps(CommonHelper commonHelper, ScenarioContext scenarioContext, AuditTrailPage auditTrailPage, CustomItemHelper customItemHelper, SearchReplaceHelper searchReplaceHelper)
    {
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _customItemHelper = customItemHelper;
      _scenarioContext = scenarioContext;
      _searchReplaceHelper = searchReplaceHelper;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    /* Given steps to create
    Two count based custom item
    Two length based custom item
    First a count and second a length based custom item
    First a length and second a count based custom item */

    [Given(@"the estimator creates a count based custom item and length based custom item")]
    public void GivenTheEstimatorCreatesACountBasedCustomItemAndLengthBasedCustomItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _countBasedCustomItem1);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _lengthBasedCustomItem1);
    }

    [Given(@"the estimator creates a length based custom item and count based custom item")]
    public void GivenTheEstimatorCreatesALengthBasedCustomItemAndCountBasedCustomItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _lengthBasedCustomItem1);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _countBasedCustomItem1);
    }

    [Given(@"the estimator creates two count based custom items")]
    public void GivenTheEstimatorCreatesTwoCountBasedCustomItems()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _countBasedCustomItem1);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _countBasedCustomItem2);
    }

    [Given(@"the estimator creates two length based custom items")]
    public void GivenTheEstimatorCreatesTwoLengthBasedCustomItems()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _lengthBasedCustomItem1);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _lengthBasedCustomItem2);
    }

    // When step to replace a single instance custom item with another custom item
    [When(@"the estimator choose to replace the Custom item with another Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithAnotherCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(1);
    }

    // Then steps to verify single instance of custom item replaced with another cusom item
    [Then(@"the count based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[0], 1);
    }

    [Then(@"the count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[1], 1);
    }

    [Then(@"the length based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[2], 1);
    }

    [Then(@"the length based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[3], 1);
    }

    // When step to replace multiple instance custom item with another custom item
    [When(@"the estimator choose to replace the multiple instance Custom item with another Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheMultipleInstanceCustomItemWithAnotherCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(2, 0, true);
    }

    // Then steps to verify multiple instance of custom items replace with another custom item
    [Then(@"the multiple instance count based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[1], customItemDataList[4], searchReplaceMultipleInstanceItemsList[0] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsLBCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[3], customItemDataList[0], searchReplaceMultipleInstanceItemsList[2] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsLBCustomItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[5], customItemDataList[3], searchReplaceMultipleInstanceItemsList[4] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the count based Favorite Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheCountBasedFavoriteTradeServiceItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[29], customItemDataList[3], searchReplaceSingleInstanceItemsList[30] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the length based Favorite Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheLengthBasedFavoriteTradeServiceItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[23], customItemDataList[3], searchReplaceMultipleInstanceItemsList[22] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsLBCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[7], customItemDataList[1], searchReplaceMultipleInstanceItemsList[6] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsLBCustomItemList);
    }

    [Then(@"the multiple instance count based and length based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedAndLengthBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _clbCustomItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[9], customItemDataList[4], searchReplaceMultipleInstanceItemsList[8] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _clbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance count based and length based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedAndLengthBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _clbCustomItemsReplacedAsLBCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[11], customItemDataList[0], searchReplaceMultipleInstanceItemsList[10] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _clbCustomItemsReplacedAsLBCustomItemList);
    }

    [Then(@"the multiple instance length based and count based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedAndCountBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _lcbCustomItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[13], customItemDataList[1], searchReplaceMultipleInstanceItemsList[12] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lcbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance length based and count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedAndCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _lcbCustomItemsReplacedAsLBCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[15], customItemDataList[3], searchReplaceMultipleInstanceItemsList[14] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lcbCustomItemsReplacedAsLBCustomItemList);
    }

    // When steps to replace single instance custom item with trade service item
    [When(@"the estimator choose to replace the Custom item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecCountBasedTradeServiceItem1, false);
    }

    [When(@"the estimator choose to replace the Custom item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecLengthBasedTradeServiceItem1, false);
    }

    // Then steps to verify single instance of custom item replaced with trade service item
    [Then(@"the count based custom item should replace with count based Trade Service item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[4], 0);
    }

    [Then(@"the count based custom item should replace with length based Trade Service item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[5], 0);
    }

    [Then(@"the length based custom item should replace with count based Trade Service item in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[6], 0);
    }

    [Then(@"the length based custom item should replace with length based Trade Service item in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[7], 0);
    }

    // When steps to replace multiple instance custom items with trade service item
    [When(@"the estimator choose to replace multiple instance Custom item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 1, naElecCountBasedTradeServiceItem1, true);
    }

    [When(@"the estimator choose to replace multiple instance Custom item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 1, naElecLengthBasedTradeServiceItem1, true);
    }

    // Then steps to verify multiple instance of custom item replaced with trade service item
    [Then(@"the multiple instance count based Custom item should replace with the count based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[17], searchReplaceMultipleInstanceItemsList[16] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance count based Custom item should replace with the length based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsLBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[19], searchReplaceMultipleInstanceItemsList[18] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsLBTradeServiceItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the count based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[21], searchReplaceMultipleInstanceItemsList[20] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the length based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsLBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[23], searchReplaceMultipleInstanceItemsList[22] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsLBTradeServiceItemList);
    }

    // When steps to replace single instance custom item with item library item
    [When(@"the estimator choose to replace the Custom item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithCountBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecCountBasedItemLibraryItem1, false);
    }

    [When(@"the estimator choose to replace the Custom item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecLengthBasedItemLibraryItem1, false);
    }

    // Then steps to verify single instance of custom item replaced with item library item
    [Then(@"the count based custom item should be replaced with length based Item Library item in the Audit Trail")]
    [Then(@"the count based custom item should be replaced with count based Item Library item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldBeReplacedWithCountBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[8], 0);
    }

    [Then(@"the length based custom item should be replaced with count based Item Library item in the Audit Trail")]
    [Then(@"the length based custom item should be replaced with length based Item Library item in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldBeReplacedWithLengthBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[9], 0);
    }

    // When steps to replace multiple instance custom item with item library item
    [When(@"the estimator choose to replace multiple instance Custom item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithCountBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecCountBasedItemLibraryItem1, true);
    }

    [When(@"the estimator choose to replace multiple instance Custom item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecLengthBasedItemLibraryItem1, true);
    }

    // Then steps to verify multiple instance of custom item replaced with item library item
    [Then(@"the multiple instance count based custom item should be replaced with count based Item Library item in the Audit Trail")]
    [Then(@"the multiple instance count based custom item should be replaced with length based Item Library item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldBeReplacedWithCountBasedItemLibraryItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsCBLBItemLibraryItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[24], searchReplaceSingleInstanceItemsList[8] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsCBLBItemLibraryItemList);
    }

    [Then(@"the multiple instance length based custom item should be replaced with count based Item Library item in the Audit Trail")]
    [Then(@"the multiple instance length based custom item should be replaced with length based Item Library item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldBeReplacedWithCountBasedItemLibraryItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsCBLBItemLibraryItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[25], searchReplaceSingleInstanceItemsList[9] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsCBLBItemLibraryItemList);
    }

    // When steps to replace single instance trade service item with custom item
    [When(@"the estimator choose to replace the length based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace the count based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace the count based Trade service item with count based Custom item")]
    [When(@"the estimator choose to replace the length based Trade service item with count based Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheCountBasedTradeServiceItemWithCountBasedCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(itemToReplaceindex, lineItemRowindex);
    }

    // Then steps to verify single instance of trade service item replaced with custom item
    [Then(@"the count based Trade service item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[10], 0);
    }

    [Then(@"the count based Trade service item should replace the length based Custom item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[11], 0);
    }

    [Then(@"the length based Trade service item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[12], 0);
    }

    [Then(@"the length based Trade service item should replace with the length based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[13], 0);
    }

    // When steps to replace multiple instance trade service items with custom item
    [When(@"the estimator choose to replace multiple instance count based Trade service item with count based Custom item")]
    [When(@"the estimator choose to replace multiple instance count based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace multiple instance length based Trade service item with count based Custom item")]
    [When(@"the estimator choose to replace multiple instance length based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace Trade service item with empty size Custom item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceTradeServiceItemWithCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(1, lineItemRowindex, true);
    }

    // Then steps to verify multiple instance of trade service items replaced with custom item
    [Then(@"the multiple instance count based Trade service item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedTradeServiceItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { customItemDataList[1], searchReplaceSingleInstanceItemsList[10], searchReplaceSingleInstanceItemsList[10] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance count based Trade service item should replace the length based Custom item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedTradeServiceItemShouldReplaceTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsLBCustomItemList = new List<EstimateLineItemData>() { customItemDataList[0], searchReplaceSingleInstanceItemsList[11], searchReplaceSingleInstanceItemsList[11] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsLBCustomItemList);
    }

    [Then(@"the multiple instance length based Trade service item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedTradeServiceItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _lbTradeServiceItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { customItemDataList[1], searchReplaceSingleInstanceItemsList[12], searchReplaceSingleInstanceItemsList[12] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance length based Trade service item should replace with the length based Custom item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedTradeServiceItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _lbTradeServiceItemsReplacedAsLBCustomItemList = new List<EstimateLineItemData>() { customItemDataList[0], searchReplaceSingleInstanceItemsList[13], searchReplaceSingleInstanceItemsList[13] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemsReplacedAsLBCustomItemList);
    }

    // When steps to replace single instance trade service item with another trade service item
    [When(@"the estimator choose to replace the Trade service item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheTradeServiceItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecCountBasedTradeServiceItem2);
    }

    [When(@"the estimator choose to replace the Trade service item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheTradeServiceItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecLengthBasedTradeServiceItem2);
    }

    // Then steps to verify single instance of trade service item replaced with another trade service item
    [Then(@"the count based Trade service item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[14], 0);
    }

    [Then(@"the count based Trade service item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[15], 0);
    }

    [Then(@"the length based Trade service item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[16], 0);
    }

    [Then(@"the length based Trade service item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[17], 0);
    }

    // When steps to replace multiple  instance trade service item with another trade service item
    [When(@"the estimator choose to replace multiple instance Trade service item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceTradeServiceItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecCountBasedTradeServiceItem2, true);
    }

    [When(@"the estimator choose to replace with favorite list item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceTradeServiceItemWithFavoriteListItem()
    {
      _searchReplaceHelper.SearchReplaceWithFavoriteItemInAuditTrail(0, true);
    }

    [When(@"the estimator choose to replace multiple instance Trade service item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceTradeServiceItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecLengthBasedTradeServiceItem2, true);
    }

    // Then steps to verify multiple instance of trade service item replaced with another trade service item
    [Then(@"the multiple instance count based Trade service item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedTradeServiceItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[14], searchReplaceSingleInstanceItemsList[14] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance count based Trade service item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedTradeServiceItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsLBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[15], searchReplaceSingleInstanceItemsList[15] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsLBTradeServiceItemList);
    }

    [Then(@"the multiple instance length based Trade service item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedTradeServiceItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[16], searchReplaceSingleInstanceItemsList[16] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the item should replace with the Count based Favorite Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedTradeServiceItemShouldReplaceWithTheCountBasedFavoriteTradeServiceItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[28], searchReplaceSingleInstanceItemsList[28] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedTradeServiceItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[17], searchReplaceSingleInstanceItemsList[17] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsCBTradeServiceItemList);
    }

    // When steps to replace single instance trade service item with item library item
    [When(@"the estimator choose to replace the length based Trade service item with count based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCountBasedTradeServiceItemWithCountBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecCountBasedItemLibraryItem1);
    }

    [When(@"the estimator choose to replace the length based Trade service item with length based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheLengthBasedTradeServiceItemWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecLengthBasedItemLibraryItem1);
    }

    // Then steps to verify single instance of trade service item replaced with item library item
    [Then(@"the count based Trade service item should replace with the count based Item Library item in the Audit Trail")]
    [Then(@"the count based Trade service item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceWithTheCountBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[18], 0);
    }

    [Then(@"the length based Trade service item should replace with the length based Item Library item in the Audit Trail")]
    [Then(@"the length based Trade service item should replace with the count based Item Library item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheLengthBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[19], 0);
    }

    // When steps to replace multiple instance trade service item with item library item
    [When(@"the estimator choose to replace multiple instance count based Trade service item with count based Item Library item")]
    [When(@"the estimator choose to replace multiple instance length based Trade service item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceTradeServiceItemWithCountBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecCountBasedItemLibraryItem1, true);
    }

    [When(@"the estimator choose to replace multiple instance count based Trade service item with length based Item Library item")]
    [When(@"the estimator choose to replace multiple instance length based Trade service item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceTradeServiceItemWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecLengthBasedItemLibraryItem1, true);
    }

    // Then steps to verify multiple instance of trade service item replaced with item library item
    [Then(@"the multiple instance count based Trade service item should replace with the count based Item Library item in the Audit Trail")]
    [Then(@"the multiple instance count based Trade service item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedTradeServiceItemShouldReplaceWithTheItemLibraryItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsItemLibraryItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[18], searchReplaceSingleInstanceItemsList[18] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsItemLibraryItemList);
    }

    [Then(@"the multiple instance length based Trade service item should replace with the count based Item Library item in the Audit Trail")]
    [Then(@"the multiple instance length based Trade service item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedTradeServiceItemShouldReplaceWithTheItemLibraryItemInTheAuditTrail()
    {
      var _cbTradeServiceItemsReplacedAsItemLibraryItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[19], searchReplaceSingleInstanceItemsList[19] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemsReplacedAsItemLibraryItemList);
    }

    // When steps to replace single instance item library item with custom item
    [When(@"the estimator choose to replace the Item Library item with length based Custom item")]
    [When(@"the estimator choose to replace the Item Library item with count based Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(1, lineItemRowindex);
    }

    // Then steps to verify single instance of item library item replaced with custom item
    [Then(@"the count based Item Library item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[10], 1);
    }

    [Then(@"the count based Item Library item should replace with the length based Custom item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[20], 1);
    }

    [Then(@"the length based Item Library item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedItemLibraryItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[12], 1);
    }

    [Then(@"the length based Item Library item should replace with the length based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedItemLibraryItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[21], 1);
    }

    // When steps to replace multiple instance item library items with custom item
    [When(@"the estimator choose to replace multiple instance Item Library item with count based Custom item")]
    [When(@"the estimator choose to replace multiple instance Item Library item with length based Custom item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceItemLibraryItemWithCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(1, lineItemRowindex, true);
    }

    // Then steps to verify multiple instance of item library items replaced with custom item
    [Then(@"the multiple instance count based Item Library item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedItemLibraryItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _cbItemLibraryItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { customItemDataList[1], searchReplaceSingleInstanceItemsList[10], searchReplaceSingleInstanceItemsList[10] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance count based Item Library item should replace with the length based Custom item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedItemLibraryItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _cbItemLibraryItemsReplacedAsLBCustomItemList = new List<EstimateLineItemData>() { customItemDataList[0], searchReplaceSingleInstanceItemsList[20], searchReplaceSingleInstanceItemsList[20] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryItemsReplacedAsLBCustomItemList);
    }

    [Then(@"the multiple instance length based Item Library item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedItemLibraryItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _lbItemLibraryItemsReplacedAsCBCustomItemList = new List<EstimateLineItemData>() { customItemDataList[1], searchReplaceSingleInstanceItemsList[12], searchReplaceSingleInstanceItemsList[12] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance length based Item Library item should replace with the length based Custom item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedItemLibraryItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _lbItemLibraryItemsReplacedAsLBCustomItemList = new List<EstimateLineItemData>() { customItemDataList[0], searchReplaceSingleInstanceItemsList[21], searchReplaceSingleInstanceItemsList[21] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryItemsReplacedAsLBCustomItemList);
    }

    // When steps to replace single instance item library item with trade service item
    [When(@"the estimator choose to replace the Item Library item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecCountBasedTradeServiceItem3);
    }

    [When(@"the estimator choose to replace the Item Library item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecLengthBasedTradeServiceItem2);
    }

    // Then steps to verify single instance of item library item replaced with trade service item
    [Then(@"Then the count based Item Library item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenThenTheCountBasedItemLibraryItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[22], 0);
    }

    [Then(@"Then the count based Item Library item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenThenTheCountBasedItemLibraryItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[15], 0);
    }

    [Then(@"Then the length based Item Library item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenThenTheLengthBasedItemLibraryItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[23], 0);
    }

    [Then(@"Then the length based Item Library item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenThenTheLengthBasedItemLibraryItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[17], 0);
    }

    // When steps to replace multiple instance item library item with trade service item
    [When(@"the estimator choose to replace multiple instance Item Library items with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceItemLibraryItemsWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecCountBasedTradeServiceItem3, true);
    }

    [When(@"the estimator choose to replace multiple instance Item Library items with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceItemLibraryItemsWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(_scenarioRegionIndustry, 0, naElecLengthBasedTradeServiceItem2, true);
    }

    // Then steps to verify multiple instance of item library items replaced with trade service item
    [Then(@"the multiple instance count based Item Library item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedItemLibraryItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbItemLibraryItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[22], searchReplaceSingleInstanceItemsList[22] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance count based Item Library item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedItemLibraryItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbItemLibraryItemsReplacedAsLBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[15], searchReplaceSingleInstanceItemsList[15] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryItemsReplacedAsLBTradeServiceItemList);
    }

    [Then(@"the multiple instance length based Item Library item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedItemLibraryItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbItemLibraryItemsReplacedAsCBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[23], searchReplaceSingleInstanceItemsList[23] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance length based Item Library item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedItemLibraryItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbItemLibraryItemsReplacedAsLBTradeServiceItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[17], searchReplaceSingleInstanceItemsList[17] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryItemsReplacedAsLBTradeServiceItemList);
    }

    // When steps to replace single instance item library item with another item library item
    [When(@"the estimator choose to replace the Item Library item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithSecondItemLibraryItemInAuditTrail(0, naElecCountBasedItemLibraryItem2);
    }

    [When(@"the estimator choose to replace the Item Library item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithSecondItemLibraryItemInAuditTrail(0, naElecLengthBasedItemLibraryItem2);
    }

    // When steps to replace multiple instance item library items with another item library item
    [When(@"the estimator choose to replace multiple instance Item Library items with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceItemLibraryItemsWithCountBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithSecondItemLibraryItemInAuditTrail(0, naElecCountBasedItemLibraryItem2, true);
    }

    [When(@"the estimator choose to replace multiple instance Item Library items with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceItemLibraryItemsWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithSecondItemLibraryItemInAuditTrail(0, naElecLengthBasedItemLibraryItem2, true);
    }

    // Then steps to verify single instance of item library item replaced with another item library item
    [Then(@"the count based Item Library item should replace with the count based Item Library item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceWithTheCountBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[24], 0);
    }

    [Then(@"the count based Item Library item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceWithTheLengthBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[25], 0);
    }

    [Then(@"the length based Item Library item should replace with the count based Item Library item in the Audit Trail")]
    [Then(@"the length based Item Library item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheLengthBasedItemLibraryItemShouldReplaceWithTheCountBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[26], 0);
    }

    // Then steps to verify multiple instance of item library items replaced with another item library item
    [Then(@"the multiple instance count based Item Library item should replace with the count based Item Library item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedItemLibraryItemShouldReplaceWithTheCountBasedItemLibraryItemInTheAuditTrail()
    {
      var _cbItemLibraryItemsReplacedAsCBItemLibraryItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[24], searchReplaceSingleInstanceItemsList[24] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryItemsReplacedAsCBItemLibraryItemList);
    }

    [Then(@"the multiple instance count based Item Library item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheMultipleInstanceCountBasedItemLibraryItemShouldReplaceWithTheLengthBasedItemLibraryItemInTheAuditTrail()
    {
      var _cbItemLibraryItemsReplacedAsLBItemLibraryItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[25], searchReplaceSingleInstanceItemsList[25] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryItemsReplacedAsLBItemLibraryItemList);
    }

    [Then(@"the multiple instance length based Item Library item should replace with the count based Item Library item in the Audit Trail")]
    [Then(@"multiple instance the length based Item Library item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheMultipleInstanceLengthBasedItemLibraryItemShouldReplaceWithTheItemLibraryItemInTheAuditTrail()
    {
      var _lbItemLibraryItemsReplacedAsItemLibraryItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[26], searchReplaceSingleInstanceItemsList[26] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryItemsReplacedAsItemLibraryItemList);
    }

    // When and Then steps to replace trade service with empty size item library item and custom item
    [When(@"the estimator choose to replace Trade service item with empty size Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTradeServiceItemWithEmptySizeItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecEmptySizeItemLibraryItem, true);
    }

    [Then(@"the Trade service item should replace with the empty size Item Library item in the Audit Trail")]
    public void ThenTheTradeServiceItemShouldReplaceWithTheEmptySizeItemLibraryItemInTheAuditTrail()
    {
      var _tradeServiceItemReplacedAsEmptySizeItemLibraryItemList = new List<EstimateLineItemData>() { searchReplaceSingleInstanceItemsList[27], searchReplaceSingleInstanceItemsList[27] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _tradeServiceItemReplacedAsEmptySizeItemLibraryItemList);
    }

    [Then(@"the Trade service item should replace with the empty size Custom item in the Audit Trail")]
    public void ThenTheTradeServiceItemShouldReplaceWithTheEmptySizeCustomItemInTheAuditTrail()
    {
      var _tradeServiceItemReplacedAsEmptySizeCustomItemList = new List<EstimateLineItemData>() { searchReplaceMultipleInstanceItemsList[26], searchReplaceMultipleInstanceItemsList[27], searchReplaceMultipleInstanceItemsList[27] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _tradeServiceItemReplacedAsEmptySizeCustomItemList);
    }
  }
}
