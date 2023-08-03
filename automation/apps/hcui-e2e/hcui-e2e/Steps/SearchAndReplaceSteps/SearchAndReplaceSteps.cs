using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Helpers.SearchReplace;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData.CustomItems;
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
    private ScenarioContext _scenarioContext;
    private SearchReplaceHelper _searchReplaceHelper;
    private CommonHelper _commonHelper;
    private CustomItemHelper _customItemHelper;

    private List<CustomItemsData> customItemsList = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private List<CustomItemsData> searchReplaceMultipleInstanceItemsList = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceMultipleInstance.json"));

    private CustomItemsData _countBasedCustomItem1 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private CustomItemsData _countBasedCustomItem2 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[4];
    private CustomItemsData _lengthBasedCustomItem1 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private CustomItemsData _lengthBasedCustomItem2 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[3];

    private Content naElecCountBasedTradeServiceItem1 = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private Content naElecLengthBasedTradeServiceItem1 = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private Content naElecCountBasedTradeServiceItem2 = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[19];
    private Content naElecLengthBasedTradeServiceItem2 = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[20];
    private Content naElecCountBasedTradeServiceItem3 = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[21];

    private ItemLibrary naElecCountBasedItemLibraryItem1 = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private ItemLibrary naElecLengthBasedItemLibraryItem1 = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private ItemLibrary naElecCountBasedItemLibraryItem2 = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[7];
    private ItemLibrary naElecLengthBasedItemLibraryItem2 = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[9];

    private CustomItemsData _cbCustomItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[0];
    private CustomItemsData _cbCustomItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[1];
    private CustomItemsData _lbCustomItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[2];
    private CustomItemsData _lbCustomItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[3];
                             
    private CustomItemsData _cbCustomItemReplacedAsCBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[4];
    private CustomItemsData _cbCustomItemReplacedAsLBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[5];
    private CustomItemsData _lbCustomItemReplacedAsCBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[6];
    private CustomItemsData _lbCustomItemReplacedAsLBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[7];

    private CustomItemsData _cbCustomItemReplacedAsCBLBItemLibraryItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[8];
    private CustomItemsData _lbcustomItemReplacedAsCBLBItemLibraryItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[9];

    private CustomItemsData _cbTradeServiceItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[10];
    private CustomItemsData _cbTradeServiceItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[11];
    private CustomItemsData _lbTradeServiceItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[12];
    private CustomItemsData _lbTradeServiceItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[13];

    private CustomItemsData _cbTradeServiceItemReplacedAsCBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[14];
    private CustomItemsData _cbTradeServiceItemReplacedAsLBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[15];
    private CustomItemsData _lbTradeServiceItemReplacedAsCBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[16];
    private CustomItemsData _lbTradeServiceItemReplacedAsLBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[17];

    private CustomItemsData _cbTradeServiceItemReplacedAsCBLBItemLibraryItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[18];
    private CustomItemsData _lbTradeServiceItemReplacedAsCBLBItemLibraryItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[19];

    private CustomItemsData _cbItemLibraryItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[10];
    private CustomItemsData _cbItemLibraryItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[20];
    private CustomItemsData _lbItemLibraryItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[12];
    private CustomItemsData _lbItemLibraryItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[21];

    private CustomItemsData _cbItemLibraryItemReplacedAsCBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[22];
    private CustomItemsData _cbItemibraryItemReplacedAsLBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[15];
    private CustomItemsData _lbItemLibraryItemReplacedAsCBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[23];
    private CustomItemsData _lbItemLibraryItemReplacedAsLBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[17];

    private CustomItemsData _cbItemLibraryReplacedAsCBItemLibraryItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[24];
    private CustomItemsData _cbItemLibraryReplacedAsLBItemLibraryItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[25];
    private CustomItemsData _lbItemLibraryReplacedAsCBLBItemLibraryItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[26];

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
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[1]);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[10]);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _countBasedCustomItem1);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _countBasedCustomItem2);
    }

    [Given(@"the estimator creates two length based custom items")]
    public void GivenTheEstimatorCreatesTwoLengthBasedCustomItems()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[0]);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[11]);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _lengthBasedCustomItem1);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _lengthBasedCustomItem2);
    }

    // When step to replace a single instance custom item with another custom item
    [When(@"the estimator choose to replace the Custom item with another Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithAnotherCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(1);
    }

    // When step to replace multiple instance custom item with another custom item
    [When(@"the estimator choose to replace the multiple instance Custom item with another Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheMultipleInstanceCustomItemWithAnotherCustomItem()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[6], 1);
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(2, 0, true);
    }

    // When steps to replace single instance custom item with trade service item
    [When(@"the estimator choose to replace the Custom item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithCountBasedTradeServiceItem()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[9], 1);
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, naElecCountBasedTradeServiceItem1, false);
    }

    [When(@"the estimator choose to replace the Custom item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithLengthBasedTradeServiceItem()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[12], 1);
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, naElecLengthBasedTradeServiceItem1, false);
    }

    // When steps to replace multiple instance custom items with trade service item
    [When(@"the estimator choose to replace multiple instance Custom item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithCountBasedTradeServiceItem()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[3], 1);
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(1, naElecCountBasedTradeServiceItem1, true);
    }

    [When(@"the estimator choose to replace multiple instance Custom item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithLengthBasedTradeServiceItem()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[10], 1);
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(1, naElecLengthBasedTradeServiceItem1, true);
    }

    [When(@"the estimator choose to replace the Custom item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithCountBasedItemLibraryItem()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[8], 1);
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecCountBasedItemLibraryItem1, false);
    }

    // When steps to replace single instance custom item with item library item
    [When(@"the estimator choose to replace the Custom item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithLengthBasedItemLibraryItem()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[5], 0);
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecLengthBasedItemLibraryItem1, false);
    }

    // Then steps to verify single instance of custom item replaced with another cusom item
    [Then(@"the count based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemReplacedAsCBCustomItem, 1);
    }

    [Then(@"the count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemReplacedAsLBCustomItem, 1);
    }

    [Then(@"the length based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemReplacedAsCBCustomItem, 1);
    }

    [Then(@"the length based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemReplacedAsLBCustomItem, 1);
    }

    // Then steps to verify multiple instance of custom items replace with another custom item
    [Then(@"the multiple instance count based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsCBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[1], customItemsList[4], searchReplaceMultipleInstanceItemsList[0] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsLBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[3], customItemsList[0], searchReplaceMultipleInstanceItemsList[2] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsLBCustomItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsCBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[5], customItemsList[3], searchReplaceMultipleInstanceItemsList[4] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsLBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[7], customItemsList[1], searchReplaceMultipleInstanceItemsList[6] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsLBCustomItemList);
    }

    [Then(@"the multiple instance count based and length based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedAndLengthBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[5], 1);
      var _clbCustomItemsReplacedAsCBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[9], customItemsList[4], searchReplaceMultipleInstanceItemsList[8] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _clbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance count based and length based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedAndLengthBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _clbCustomItemsReplacedAsLBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[11], customItemsList[0], searchReplaceMultipleInstanceItemsList[10] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _clbCustomItemsReplacedAsLBCustomItemList);
    }

    [Then(@"the multiple instance length based and count based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedAndCountBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[7], 1);
      var _lcbCustomItemsReplacedAsCBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[13], customItemsList[1], searchReplaceMultipleInstanceItemsList[12] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lcbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance length based and count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedAndCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[8], 0);
      var _lcbCustomItemsReplacedAsLBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[15], customItemsList[3], searchReplaceMultipleInstanceItemsList[14] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lcbCustomItemsReplacedAsLBCustomItemList);
    }

    // Then steps to verify single instance of custom item replaced with trade service item
    [Then(@"the count based custom item should replace with count based Trade Service item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithCountBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[7], 0);
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemReplacedAsCBTradeServiceItem, 0);
    }

    [Then(@"the count based custom item should replace with length based Trade Service item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithLengthBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[6], 0);
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemReplacedAsLBTradeServiceItem, 0);
    }

    [Then(@"the length based custom item should replace with count based Trade Service item in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemReplacedAsCBTradeServiceItem, 0);
    }

    [Then(@"the length based custom item should replace with length based Trade Service item in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemReplacedAsLBTradeServiceItem, 0);
    }

    // Then steps to verify multiple instance of custom item replaced with trade service item
    [Then(@"the multiple instance count based Custom item should replace with the count based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsCBTradeServiceItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[17], searchReplaceMultipleInstanceItemsList[16] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance count based Custom item should replace with the length based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsLBTradeServiceItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[19], searchReplaceMultipleInstanceItemsList[18] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsLBTradeServiceItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the count based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsCBTradeServiceItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[21], searchReplaceMultipleInstanceItemsList[20] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the length based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsLBTradeServiceItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[23], searchReplaceMultipleInstanceItemsList[22] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsLBTradeServiceItemList);
    }

    // Then steps to verify single instance of custom item replaced with item library item
    [Then(@"the count based custom item should be replaced with length based Item Library item in the Audit Trail")]
    [Then(@"the count based custom item should be replaced with count based Item Library item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldBeReplacedWithCountBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemReplacedAsCBLBItemLibraryItem, 0);
    }

    [Then(@"the length based custom item should be replaced with count based Item Library item in the Audit Trail")]
    [Then(@"the length based custom item should be replaced with length based Item Library item in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldBeReplacedWithLengthBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbcustomItemReplacedAsCBLBItemLibraryItem, 0);
    }

    [When(@"the estimator choose to replace the length based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace the count based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace the count based Trade service item with count based Custom item")]
    [When(@"the estimator choose to replace the length based Trade service item with count based Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheCountBasedTradeServiceItemWithCountBasedCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(itemToReplaceindex, lineItemRowindex);
    }

    [Then(@"the count based Trade service item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemReplacedAsCBCustomItem, 0);
    }

    [Then(@"the count based Trade service item should replace the length based Custom item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemReplacedAsLBCustomItem, 0);
    }

    [Then(@"the length based Trade service item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemReplacedAsCBCustomItem, 0);
    }

    [Then(@"the length based Trade service item should replace with the length based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemReplacedAsLBCustomItem, 0);
    }

    [When(@"the estimator choose to replace the Trade service item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheTradeServiceItemWithCountBasedTradeServiceItem()
    {
      //_searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0,naElecCountBasedTradeServiceItem2);
    }

    [When(@"the estimator choose to replace the Trade service item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheTradeServiceItemWithLengthBasedTradeServiceItem()
    {
      //_searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0,naElecLengthBasedTradeServiceItem2);
    }

    [Then(@"the count based Trade service item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemReplacedAsCBTradeServiceItem, 0);
    }

    [Then(@"the count based Trade service item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemReplacedAsLBTradeServiceItem, 0);
    }

    [Then(@"the length based Trade service item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemReplacedAsCBTradeServiceItem, 0);
    }

    [Then(@"the length based Trade service item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemReplacedAsLBTradeServiceItem, 0);
    }

    [When(@"the estimator choose to replace the length based Trade service item with count based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCountBasedTradeServiceItemWithCountBasedItemLibraryItem()
    {
      //_searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0,naElecCountBasedItemLibraryItem1);
    }

    [When(@"the estimator choose to replace the length based Trade service item with length based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheLengthBasedTradeServiceItemWithLengthBasedItemLibraryItem()
    {
      //_searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0,naElecLengthBasedItemLibraryItem1);
    }

    [Then(@"the count based Trade service item should replace with the count based Item Library item in the Audit Trail")]
    [Then(@"the count based Trade service item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceWithTheCountBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemReplacedAsCBLBItemLibraryItem, 0);
    }

    [Then(@"the length based Trade service item should replace with the length based Item Library item in the Audit Trail")]
    [Then(@"the length based Trade service item should replace with the count based Item Library item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceWithTheLengthBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemReplacedAsCBLBItemLibraryItem, 0);
    }

    [When(@"the estimator choose to replace the Item Library item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedItemLibraryItem()
    {
      _searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithSecondItemLibrary(naElecCountBasedItemLibraryItem2.Source);
    }

    [When(@"the estimator choose to replace the Item Library item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithSecondItemLibrary(naElecLengthBasedItemLibraryItem2.Source);
    }

    [Then(@"the count based Item Library item should replace with the count based Item Library item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceWithTheCountBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryReplacedAsCBItemLibraryItem, 0);
    }

    [Then(@"the length based Item Library item should replace with the count based Item Library item in the Audit Trail")]
    [Then(@"the length based Item Library item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheLengthBasedItemLibraryItemShouldReplaceWithTheCountBasedItemLibraryItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryReplacedAsCBLBItemLibraryItem, 0);
    }

    [Then(@"the count based Item Library item should replace with the length based Item Library item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceWithTheLengthBasedItemLibraryItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[1], customItemsList[10], searchReplaceMultipleInstanceItemsList[0] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryReplacedAsLBItemLibraryItem, 0);
    }

    [When(@"the estimator choose to replace the Item Library item with length based Custom item")]
    [When(@"the estimator choose to replace the Item Library item with count based Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(1, lineItemRowindex);
    }

    [Then(@"the count based Item Library item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[5], customItemsList[11], searchReplaceMultipleInstanceItemsList[4] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryItemReplacedAsCBCustomItem, 1);
    }

    [Then(@"the count based Item Library item should replace with the length based Custom item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryItemReplacedAsLBCustomItem, 1);
    }

    [Then(@"the length based Item Library item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedItemLibraryItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[9], customItemsList[10], searchReplaceMultipleInstanceItemsList[8] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryItemReplacedAsCBCustomItem, 1);
    }

    [Then(@"the length based Item Library item should replace with the length based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedItemLibraryItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryItemReplacedAsLBCustomItem, 1);
    }

    [When(@"the estimator choose to replace the Item Library item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedTradeServiceItem()
    {
      //_searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0,naElecCountBasedTradeServiceItem3);
    }
    [When(@"the estimator choose to replace the Item Library item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithLengthBasedTradeServiceItem()
    {
      //_searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0,naElecLengthBasedTradeServiceItem2);
    }

    // When steps to replace multiple instance custom items with trade service item
    [When(@"the estimator choose to replace multiple instance Custom item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(1, naElecTradeServiceCountBasedItem, true);
    }

    [When(@"the estimator choose to replace multiple instance Custom item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(1, naElecTradeServiceLengthBasedItem, true);
    }

    // Then steps to verify multiple instance of custom item replaced with trade service item
    [Then(@"the multiple instance count based Custom item should replace with the count based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsCBTradeServiceItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[17], searchReplaceMultipleInstanceItemsList[16] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance count based Custom item should replace with the length based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _cbCustomItemsReplacedAsLBTradeServiceItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[19], searchReplaceMultipleInstanceItemsList[18] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemsReplacedAsLBTradeServiceItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the count based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsCBTradeServiceItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[21], searchReplaceMultipleInstanceItemsList[20] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsCBTradeServiceItemList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the length based Trade Service item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      var _lbCustomItemsReplacedAsLBTradeServiceItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[23], searchReplaceMultipleInstanceItemsList[22] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbCustomItemsReplacedAsLBTradeServiceItemList);
    }
    /* *************************************************************************************************************************
    The below methods will be refactored/removed as part of this task https://jira.trimble.tools/browse/HON-22969 in next sprint
    Please don't make any changes to this file
    **************************************************************************************************************************** */
    #region private methods

    public void VerifyAfterReplaceInTheAuditGrid(string region, CustomItemsData customItemData, int lineItemRowindex)
    [Then(@"Then the count based Item Library item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenThenTheCountBasedItemLibraryItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemLibraryItemReplacedAsCBTradeServiceItem, 0);
    }

    [Then(@"Then the length based Item Library item should replace with the count based Trade service item in the Audit Trail")]
    public void ThenThenTheLengthBasedItemLibraryItemShouldReplaceWithTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryItemReplacedAsCBTradeServiceItem, 0);
    }

    [Then(@"Then the length based Item Library item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenThenTheLengthBasedItemLibraryItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbItemLibraryItemReplacedAsLBTradeServiceItem, 0);
    }

    [Then(@"Then the count based Item Library item should replace with the length based Trade service item in the Audit Trail")]
    public void ThenThenTheCountBasedItemLibraryItemShouldReplaceWithTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbItemibraryItemReplacedAsLBTradeServiceItem, 0);
    }

  }
}
