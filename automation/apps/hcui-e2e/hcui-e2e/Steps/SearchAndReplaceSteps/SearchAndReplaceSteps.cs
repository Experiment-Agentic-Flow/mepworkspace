using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Helpers.SearchReplace;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.SearchAndReplace;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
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
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private SearchAndReplacePage _searchAndReplacePage;
    private SearchReplaceHelper _searchReplaceHelper;
    private Spinners _spinner;
    private int itemToReplaceindex = 0;
    private int lineItemRowindex = 0;
    private CommonHelper _commonHelper;

    private List<CustomItemsData> customItemsList = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private List<CustomItemsData> searchReplaceMultipleInstanceItemsList = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceMultipleInstance.json"));

    private CustomItemsData _countBasedCustomItem1 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private CustomItemsData _countBasedCustomItem2 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[4];
    private CustomItemsData _lengthBasedCustomItem1 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private CustomItemsData _lengthBasedCustomItem2 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[3];

    private CustomItemsData _cbCustomItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[0];
    private CustomItemsData _cbCustomItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[1];
    private CustomItemsData _lbCustomItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[2];
    private CustomItemsData _lbCustomItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[3];
                             
    private Content naElecCountBasedTradeServiceItem = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private Content naElecLengthBasedTradeServiceItem = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];

    private CustomItemsData _cbCustomItemReplacedAsCBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[4];
    private CustomItemsData _cbCustomItemReplacedAsLBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[5];
    private CustomItemsData _lbCustomItemReplacedAsCBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[6];
    private CustomItemsData _lbCustomItemReplacedAsLBTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[7];

    private ItemLibrary naElecCountBasedItemLibraryItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private ItemLibrary naElecLengthBasedItemLibraryItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];

    private CustomItemsData _cbCustomItemReplacedAsCBLBItemLibraryItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[8];
    private CustomItemsData _lbcustomItemReplacedAsCBLBItemLibraryItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[9];

    private CustomItemsData _cbTradeServiceItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[10];
    private CustomItemsData _lbTradeServiceItemReplacedAsCBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[11];
    private CustomItemsData _lbTradeServiceItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[12];
    private CustomItemsData _cbTradeServiceItemReplacedAsLBCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"))[13];


    /* **************************************************************************************************
       The below variable names will be changed/refactored appropriately in the upcoming refacoring tasks
    ***************************************************************************************************** */
    private CustomItemsData _countTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[0];
    private CustomItemsData _countCustomItem04 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[11];
    private CustomItemsData _countItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[4];
    private CustomItemsData _countItem03 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[9];
    private CustomItemsData _countItem04 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[11];
    private CustomItemsData _countTradeServiceItem03 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[5];
    private CustomItemsData _countTradeServiceItem04 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[6];
    private CustomItemsData _countTradeServiceItem05 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[8];
    private CustomItemHelper _customItemHelper;
    private CustomItemsData _lengthCustomItem04 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[10];
    private CustomItemsData _lengthItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[5];
    private CustomItemsData _lengthItem03 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[10];
    private CustomItemsData _lengthTradeServiceItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[2];
    private CustomItemsData _lengthTradeServiceItem03 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[7];
    private CustomItemsData _replaceWithcountTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[12];
    private CustomItemsData _replaceWithLengthTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[13];
    private ItemLibrary naElecItem02 = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[7];
    private ItemLibrary naElecLengthItem02 = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[9];
    
    public SearchAndReplaceSteps(AssertHelper assertHelper, CommonHelper commonHelper, ScenarioContext scenarioContext, AuditTrailPage auditTrailPage, CustomItemHelper customItemHelper, AuditTrailHelper auditTrailHelper, SearchAndReplacePage searchAndReplacePage, ProjectHelper projectHelper, ContentSearchPage contentSearchPage, SearchReplaceHelper searchReplaceHelper, Spinners spinners)
    {
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _contentSearchPage = contentSearchPage;
      _customItemHelper = customItemHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _searchReplaceHelper = searchReplaceHelper;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _searchAndReplacePage = searchAndReplacePage;
      _spinner = spinners;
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

    // When step to replace multiple instance custom item with another custom item
    [When(@"the estimator choose to replace the multiple instance Custom item with another Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheMultipleInstanceCustomItemWithAnotherCustomItem()
    {
      _searchReplaceHelper.SearchReplaceWithCustomItemInAuditTrail(2, 0, true);
    }

    // When steps to replace single instance custom item with trade service item
    [When(@"the estimator choose to replace the Custom item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, naElecCountBasedTradeServiceItem, false);
    }

    [When(@"the estimator choose to replace the Custom item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, naElecLengthBasedTradeServiceItem, false);
    }

    // When steps to replace multiple instance custom items with trade service item
    [When(@"the estimator choose to replace multiple instance Custom item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(1, naElecCountBasedTradeServiceItem, true);
    }

    [When(@"the estimator choose to replace multiple instance Custom item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceMultipleInstanceCustomItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(1, naElecLengthBasedTradeServiceItem, true);
    }

    [When(@"the estimator choose to replace the Custom item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithCountBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecCountBasedItemLibraryItem, false);
    }

    // When steps to replace single instance custom item with item library item
    [When(@"the estimator choose to replace the Custom item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.SearchReplaceWithItemLibraryItemInAuditTrail(0, naElecLengthBasedItemLibraryItem, false);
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
      var _lcbCustomItemsReplacedAsCBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[13], customItemsList[1], searchReplaceMultipleInstanceItemsList[12] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lcbCustomItemsReplacedAsCBCustomItemList);
    }

    [Then(@"the multiple instance length based and count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedAndCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var _lcbCustomItemsReplacedAsLBCustomItemList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[15], customItemsList[3], searchReplaceMultipleInstanceItemsList[14] };
      _searchReplaceHelper.VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lcbCustomItemsReplacedAsLBCustomItemList);
    }

    // Then steps to verify single instance of custom item replaced with trade service item
    [Then(@"the count based custom item should replace with count based Trade Service item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbCustomItemReplacedAsCBTradeServiceItem, 0);
    }

    [Then(@"the count based custom item should replace with length based Trade Service item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithLengthBasedTradeServiceItemInTheAuditTrail()
    {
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
      _searchReplaceHelper.ReplaceItemInTheAuditGrid(itemToReplaceindex, lineItemRowindex);
    }

    [Then(@"the count based Trade service item should replace with the count based Custom item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemReplacedAsCBCustomItem, 0);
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

    [Then(@"the count based Trade service item should replace the length based Custom item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceTheLengthBasedCustomItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemReplacedAsLBCustomItem, 0);
    }


    /* **********************************************************************
       The below step definitions has to be refactored in the upcoming tasks
    ************************************************************************* */

    [Then(@"the Audit trail contains the count based Trade service item after replacement")]
    [Then(@"after replacement the Trade Service item that is count based should be present in the Audit Trail")]
    public void ThenAfterReplacementTheTradeServiceItemThatIsCountBasedShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem05, 0);
    }

    [Then(@"Custom item that is length based should be present in the Audit Trail")]
    public void ThenCustomItemThatIsLengthBasedShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lbTradeServiceItemReplacedAsCBCustomItem, 1);
    }

    [Then(@"the count based Custom item should be present in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countCustomItem04, 1);
    }

    [Then(@"the length based Item Library item should replace the count based Trade service item in the Audit Trail")]
    [Then(@"the count based Item Library item should replace the count based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countItem, 0);
    }

    [Then(@"the Trade service item should be present in the Audit Trail")]
    public void ThenTheTradeServiceItemShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _replaceWithcountTradeServiceItem, 0);
    }

    [Then(@"the Audit trail contains the length based Trade service item after replacement")]
    public void ThenTheAuditTrailContainsTheLengthBasedTradeServiceItemAfterReplacement()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _replaceWithLengthTradeServiceItem, 0);
    }

    [Then(@"the length based Item Library item should replace the length based Trade service item in the Audit Trail")]
    [Then(@"the count based Item Library item should replace the length based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthItem, 0);
    }

    [Then(@"the count based item should be present in the Audit Trail")]
    public void ThenTheCountBasedItemShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countItem04, 0);
    }

    [Then(@"the Custom item that is count based should be present in the Audit Trail")]
    public void ThenTheCustomItemThatIsCountBasedShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _cbTradeServiceItemReplacedAsCBCustomItem, 1);
    }

    [Then(@"the item should be present in the Audit Trail")]
    public void ThenTheItemShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countItem03, 0);
    }

    [Then(@"the length based Custom item should be present in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthCustomItem04, 1);
    }

    


    [Then(@"the length based item should be present in the Audit Trail")]
    public void ThenTheLengthBasedItemShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthItem03, 0);
    }

    [Then(@"the Trade Service item that is count based should be present in the Audit Trail")]
    public void ThenTheTradeServiceItemThatIsCountBasedShouldBePresentInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem03, 0);
    }

    [Then(@"the Trade Service item that is count based should be present in the Audit Trail after replacement")]
    public void ThenTheTradeServiceItemThatIsCountBasedShouldBePresentInTheAuditTrailAfterReplacement()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem04, 0);
    }

    [Then(@"after replacement the Audit trail contains the length based Trade service item")]
    [Then(@"the Trade Service item that is length based should be present in the Audit Trail after replacement")]
    public void ThenTheTradeServiceItemThatIsLengthBasedShouldBePresentInTheAuditTrailAfterReplacement()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthTradeServiceItem03, 0);
    }

    [When(@"the estimator choose to replace the length based Trade service item with count based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCountBasedTradeServiceItemWithCountBasedItemLibraryItem()
    {
      _searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithTradeService(naElecCountBasedItemLibraryItem.Source, naElecCountBasedItemLibraryItem.CatalogNumber);
    }
    
    [When(@"the estimator choose to replace the Item Library item with length based Custom item")]
    [When(@"the estimator choose to replace the Item Library item with count based Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedCustomItem()
    {
      _searchReplaceHelper.ReplaceItemInTheAuditGrid(1, lineItemRowindex);
    }

    [When(@"the estimator choose to replace the Item Library item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedItemLibraryItem()
    {
       _searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithSecondItemLibrary(naElecItem02.Source);
    }

    [When(@"the estimator choose to replace the Item Library item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithTradeService(_countTradeServiceItem.source, _countTradeServiceItem.catalogueNumber);
    }

    [When(@"the estimator choose to replace the Item Library item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithSecondItemLibrary(naElecLengthItem02.Source);
    }

    [When(@"the estimator choose to replace the Trade service item with length based Trade Service item")]
    [When(@"the estimator choose to replace the Item Library item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithLengthBasedTradeServiceItem()
    {
      _searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithTradeService(_lengthTradeServiceItem02.source, _lengthTradeServiceItem02.catalogueNumber);
    }

    [When(@"the estimator choose to replace the length based Trade service item with length based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheLengthBasedTradeServiceItemWithLengthBasedItemLibraryItem()
    {
      _searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithTradeService(naElecLengthBasedItemLibraryItem.Source, naElecLengthBasedItemLibraryItem.CatalogNumber);
    }

    [When(@"the estimator choose to replace the Trade service item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheTradeServiceItemWithCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithTradeService(_replaceWithcountTradeServiceItem.source, _replaceWithcountTradeServiceItem.catalogueNumber);
    }

    [When(@"the estimator navigates to custom item tab in search and replace panel")]
    public void WhenTheEstimatorNavigatesToCustomItemTabInSearchAndReplacePanel()
    {
      _searchAndReplacePage.ClickCustomItemsLink();
      _searchAndReplacePage.WaitForCatalogNumberHeaderToBeVisible();
    }

    [When(@"the estimator search and selects a custom item to replace and click on Replace Item button")]
    public void WhenTheEstimatorSearchAndSelectsACustomItemToReplaceAndClickOnReplaceItemButton()
    {
      _searchAndReplacePage.ClickOnLineItem(0);
      _searchAndReplacePage.ClickReplaceItemButton();
    }

    [When(@"the estimator selects an item to replace and click on replace icon")]
    public void WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon()
    {
      _auditTrailHelper.SelectAnItemToReplace(0);
    }
  }
}
