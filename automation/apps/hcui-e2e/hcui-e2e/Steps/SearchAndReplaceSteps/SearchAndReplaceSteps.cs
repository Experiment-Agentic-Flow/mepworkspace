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
    private CustomItemsData _countCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[8];
    private CustomItemsData _countCustomItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[11];
    private CustomItemsData _countCustomItem04 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[11];
    private CustomItemsData _countItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[4];
    private CustomItemsData _countItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[6];
    private CustomItemsData _countItem03 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[9];
    private CustomItemsData _countItem04 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[11];
    private CustomItemsData _countTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[0];
    private CustomItemsData _countTradeServiceItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[3];
    private CustomItemsData _countTradeServiceItem03 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[5];
    private CustomItemsData _countTradeServiceItem04 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[6];
    private CustomItemsData _countTradeServiceItem05 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[8];
    private CustomItemHelper _customItemHelper;
    private CustomItemsData _lengthCustomItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[10];
    private CustomItemsData _lengthCustomItem03 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[9];
    private CustomItemsData _lengthCustomItem04 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[10];
    private CustomItemsData _lengthItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[5];
    private CustomItemsData _lengthItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[14];
    private CustomItemsData _lengthItem03 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[10];
    private CustomItemsData _lengthTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[1];
    private CustomItemsData _lengthTradeServiceItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[2];
    private CustomItemsData _lengthTradeServiceItem03 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[7];
    private CustomItemsData _replaceWithcountTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[12];
    private CustomItemsData _replaceWithLengthTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[13];
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private SearchAndReplacePage _searchAndReplacePage;
    private SearchReplaceHelper _searchReplaceHelper;
    private Spinners _spinner;
    private List<CustomItemsData> customItemsList = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private List<CustomItemsData> searchReplaceItemsList = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"));
    private List<CustomItemsData> searchReplaceMultipleInstanceItemsList = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplaceMultipleInstance.json"));
    private int itemToReplaceindex = 0;
    private int lineItemRowindex = 0;
    private ItemLibrary naElecItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private ItemLibrary naElecItem02 = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[7];
    private ItemLibrary naElecLengthItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private ItemLibrary naElecLengthItem02 = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[9];
    private Content naElecTradeServiceCountBasedItem = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private Content naElecTradeServiceLengthBasedItem = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private CommonHelper _commonHelper;
    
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

    [Given(@"the estimator creates a count based custom item and length based custom item")]
    public void GivenTheEstimatorCreatesACountBasedCustomItemAndLengthBasedCustomItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[1]);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[0]);
    }

    [Given(@"the estimator creates a length based custom item and count based custom item")]
    public void GivenTheEstimatorCreatesALengthBasedCustomItemAndCountBasedCustomItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[0]);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[1]);
    }

    [Given(@"the estimator creates two count based custom items")]
    public void GivenTheEstimatorCreatesTwoCountBasedCustomItems()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[1]);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[13]);
    }

    [Given(@"the estimator creates two length based custom items")]
    public void GivenTheEstimatorCreatesTwoLengthBasedCustomItems()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[0]);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[14]);
    }

    [Then(@"the Audit trail contains the count based Trade service item after replacement")]
    [Then(@"after replacement the Trade Service item that is count based should be present in the Audit Trail")]
    public void ThenAfterReplacementTheTradeServiceItemThatIsCountBasedShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem05, 0);
    }

    [Then(@"Custom item that is length based should be present in the Audit Trail")]
    public void ThenCustomItemThatIsLengthBasedShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthCustomItem03, 1);
    }

    [Then(@"the length based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[12], 1);
    }

    [Then(@"the length based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[15], 1);
    }

    [Then(@"the count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[6], 1);
    }

    [Then(@"the count based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, customItemsList[13], 1);
    }

    [Then(@"the count based Custom item should be present in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countCustomItem04, 1);
    }

    [Then(@"the count based Custom item should replace the count based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countCustomItem, 0);
    }

    [Then(@"the count based Item Library item should be present in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countItem02, 0);
    }

    [Then(@"the length based Item Library item should replace the count based Trade service item in the Audit Trail")]
    [Then(@"the count based Item Library item should replace the count based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countItem, 0);
    }

    [Then(@"the Trade service item should be present in the Audit Trail")]
    public void ThenTheTradeServiceItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _replaceWithcountTradeServiceItem, 0);
    }

    [Then(@"the Audit trail contains the length based Trade service item after replacement")]
    public void ThenTheAuditTrailContainsTheLengthBasedTradeServiceItemAfterReplacement()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _replaceWithLengthTradeServiceItem, 0);
    }

    [Then(@"the length based Item Library item should replace the length based Trade service item in the Audit Trail")]
    [Then(@"the count based Item Library item should replace the length based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthItem, 0);
    }

    [Then(@"the count based item should be present in the Audit Trail")]
    public void ThenTheCountBasedItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countItem04, 0);
    }

    [Then(@"the count based Trade Service item should be present in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem, 0);
    }

    [Then(@"the count based Trade Service item should be present in the Audit Trail after replacement")]
    public void ThenTheCountBasedTradeServiceItemShouldBePresentInTheAuditTrailAfterReplacement()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem02, 0);
    }

    [Then(@"the Custom item that is count based should be present in the Audit Trail")]
    public void ThenTheCustomItemThatIsCountBasedShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countCustomItem, 1);
    }

    [Then(@"the item should be present in the Audit Trail")]
    public void ThenTheItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countItem03, 0);
    }

    [Then(@"the length based Custom item should be present in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthCustomItem04, 1);
    }

    [Then(@"the length based Custom item should replace the count based Trade service item in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countCustomItem02, 0);
    }

    [Then(@"the length based Custom item should replace the length based Trade service item in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthCustomItem02, 0);
    }

    [Then(@"the length based Custom item should replace the Trade service item in the Audit Trail")]
    public void ThenTheLengthBasedCustomItemShouldReplaceTheTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthCustomItem03, 0);
    }

    [Then(@"the length based Item Library item should be present in the Audit Trail")]
    public void ThenTheLengthBasedItemLibraryItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthItem02, 0);
    }

    [Then(@"the length based item should be present in the Audit Trail")]
    public void ThenTheLengthBasedItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthItem03, 0);
    }

    [Then(@"the length based Trade Service item should be present in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthTradeServiceItem, 0);
    }

    [Then(@"the length based Trade Service item should be present in the Audit Trail after replacement")]
    public void ThenTheLengthBasedTradeServiceItemShouldBePresentInTheAuditTrailAfterReplacement()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthTradeServiceItem02, 0);
    }

    [Then(@"the Trade Service item that is count based should be present in the Audit Trail")]
    public void ThenTheTradeServiceItemThatIsCountBasedShouldBePresentInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem03, 0);
    }

    [Then(@"the Trade Service item that is count based should be present in the Audit Trail after replacement")]
    public void ThenTheTradeServiceItemThatIsCountBasedShouldBePresentInTheAuditTrailAfterReplacement()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem04, 0);
    }

    [Then(@"after replacement the Audit trail contains the length based Trade service item")]
    [Then(@"the Trade Service item that is length based should be present in the Audit Trail after replacement")]
    public void ThenTheTradeServiceItemThatIsLengthBasedShouldBePresentInTheAuditTrailAfterReplacement()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthTradeServiceItem03, 0);
    }

    [When(@"the estimator choose to replace the length based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace the count based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace the count based Trade service item with count based Custom item")]
    [When(@"the estimator choose to replace the length based Trade service item with count based Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheCountBasedTradeServiceItemWithCountBasedCustomItem()
    {
      ReplaceItemInTheAuditGrid(itemToReplaceindex, lineItemRowindex);
    }

    [When(@"the estimator choose to replace the length based Trade service item with count based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCountBasedTradeServiceItemWithCountBasedItemLibraryItem()
    {
      SelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithTradeService(naElecItem.Source, naElecItem.CatalogNumber);
    }

    [When(@"the estimator choose to replace the Custom item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithCountBasedItemLibraryItem()
    {
      SelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithItemLibrary(naElecItem.Source);
    }

    [When(@"the estimator choose to replace the Custom item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithCountBasedTradeServiceItem()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon();
      _searchReplaceHelper.ChooseToReplaceWithTradeService(naElecTradeServiceCountBasedItem.Source, naElecTradeServiceCountBasedItem.CatalogNumber);
    }

    [When(@"the estimator choose to replace the Custom item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithLengthBasedItemLibraryItem()
    {
      SelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithItemLibrary(naElecLengthItem.Source);
    }

    [When(@"the estimator choose to replace the Custom item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithLengthBasedTradeServiceItem()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon();
      _searchReplaceHelper.ChooseToReplaceWithTradeService(naElecTradeServiceLengthBasedItem.Source, naElecTradeServiceLengthBasedItem.CatalogNumber);
    }

    [When(@"the estimator choose to replace the Item Library item with length based Custom item")]
    [When(@"the estimator choose to replace the Item Library item with count based Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedCustomItem()
    {
      ReplaceItemInTheAuditGrid(1, lineItemRowindex);
    }

    [When(@"the estimator choose to replace the Item Library item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedItemLibraryItem()
    {
      SelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithSecondItemLibrary(naElecItem02.Source);
    }

    [When(@"the estimator choose to replace the Item Library item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithCountBasedTradeServiceItem()
    {
      SelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithTradeService(_countTradeServiceItem.source, _countTradeServiceItem.catalogueNumber);
    }

    [When(@"the estimator choose to replace the Item Library item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithLengthBasedItemLibraryItem()
    {
      SelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithSecondItemLibrary(naElecLengthItem02.Source);
    }

    [When(@"the estimator choose to replace the Trade service item with length based Trade Service item")]
    [When(@"the estimator choose to replace the Item Library item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheItemLibraryItemWithLengthBasedTradeServiceItem()
    {
      SelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithTradeService(_lengthTradeServiceItem02.source, _lengthTradeServiceItem02.catalogueNumber);
    }

    [When(@"the estimator choose to replace the length based Trade service item with length based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheLengthBasedTradeServiceItemWithLengthBasedItemLibraryItem()
    {
      SelectAnItemToReplace(itemToReplaceindex);
      _searchReplaceHelper.ChooseToReplaceWithTradeService(naElecLengthItem.Source, naElecLengthItem.CatalogNumber);
    }

    [When(@"the estimator choose to replace the Trade service item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheTradeServiceItemWithCountBasedTradeServiceItem()
    {
      SelectAnItemToReplace(itemToReplaceindex);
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

    [When(@"the estimator choose to replace the Custom item with another Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheCustomItemWithAnotherCustomItem()
    {
      ReplaceItemInTheAuditGrid(1, 0);
    }

    [When(@"the estimator selects an item to replace and click on replace icon")]
    public void WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon()
    {
      _auditTrailHelper.SelectAnItemToReplace(0);
    }

    [When(@"the estimator choose to replace the multiple instance Custom item with another Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheMultipleInstanceCustomItemWithAnotherCustomItem()
    {
      ReplaceItemInTheAuditGrid(2, 0,true);
    }

    [Then(@"the multiple instance count based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[1], customItemsList[13], searchReplaceMultipleInstanceItemsList[0] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
    }

    [Then(@"the multiple instance count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[3], customItemsList[0], searchReplaceMultipleInstanceItemsList[2] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[5], customItemsList[14], searchReplaceMultipleInstanceItemsList[4] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
    }

    [Then(@"the multiple instance length based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[7], customItemsList[1], searchReplaceMultipleInstanceItemsList[6] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
    }

    [Then(@"the multiple instance count based and length based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedAndLengthBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[9], customItemsList[13], searchReplaceMultipleInstanceItemsList[8] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
    }

    [Then(@"the multiple instance count based and length based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceCountBasedAndLengthBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[11], customItemsList[0], searchReplaceMultipleInstanceItemsList[10] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
    }

    [Then(@"the multiple instance length based and count based Custom item should replace with the length based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedAndCountBasedCustomItemShouldReplaceWithTheLengthBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[13], customItemsList[14], searchReplaceMultipleInstanceItemsList[12] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
    }

    [Then(@"the multiple instance length based and count based Custom item should replace with the count based Custom item in the audit trail")]
    public void ThenTheMultipleInstanceLengthBasedAndCountBasedCustomItemShouldReplaceWithTheCountBasedCustomItemInTheAuditTrail()
    {
      var searchReplaceItemsDataList = new List<CustomItemsData>() { searchReplaceMultipleInstanceItemsList[15], customItemsList[1], searchReplaceMultipleInstanceItemsList[14] };
      VerifyMultipleRowsAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceItemsDataList);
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
    {
      _searchAndReplacePage.WaitForReplaceItemButtontoBeInvisible();
      _auditTrailPage.ClickCustomItemsLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(region, customItemData, lineItemRowindex);
      _projectHelper.DeleteAllProjects();
    }

    private void ReplaceItemInTheAuditGrid(int itemToReplaceindex, int lineItemRowindex,bool shouldReplaceMultipleInstance=false)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.SelectAnItemToReplace(itemToReplaceindex);
      if (shouldReplaceMultipleInstance)
      {
        _searchAndReplacePage.ClickReplaceMultipleInstanceCheckBox();
      }
      WhenTheEstimatorNavigatesToCustomItemTabInSearchAndReplacePanel();
      _searchAndReplacePage.ClickOnLineItem(lineItemRowindex);
      _searchAndReplacePage.ClickReplaceItemButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void SelectAnItemToReplace(int itemToReplaceindex)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.SelectAnItemToReplace(itemToReplaceindex);
    }

    public void VerifyMultipleRowsAfterReplaceInTheAuditGrid(string region, List<CustomItemsData> customItemsDataList)
    {
      _searchAndReplacePage.WaitForReplaceItemButtontoBeInvisible();
      _auditTrailPage.ClickCustomItemsLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      for (int index = 0; index < customItemsDataList.Count; index++)
      {
        _assertHelper.AssertHelper_AuditTrailGrid(region, customItemsDataList[index],index);
      }
      _projectHelper.DeleteAllProjects();
    }

    #endregion private methods
  }
}
