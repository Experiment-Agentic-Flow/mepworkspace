using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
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
    private CustomItemsData _countItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[4];
    private CustomItemsData _countItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[6];
    private CustomItemsData _countTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[0];
    private CustomItemHelper _customItemHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private CustomItemsData _lengthCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[9];
    private CustomItemsData _lengthCustomItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[10];
    private CustomItemsData _lengthItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[5];
    private CustomItemsData _lengthItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[7];
    private CustomItemsData _lengthTradeServiceItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[1];
    private CustomItemsData _lengthTradeServiceItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[2];
    private CustomItemsData _countTradeServiceItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/SearchReplace.json"))[3];
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private SearchAndReplacePage _searchAndReplacePage;
    private SearchReplaceHelper _searchReplaceHelper;
    private Spinners _spinner;
    private List<CustomItemsData> customItemsList = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private int lineItemRowindex = 0;
    private Content naElecContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private Content naElecTradeServiceItem = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private ItemLibrary naElecItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private ItemLibrary naElecLengthItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];

    public SearchAndReplaceSteps(AssertHelper assertHelper, ScenarioContext scenarioContext, AuditTrailPage auditTrailPage, CustomItemHelper customItemHelper, AuditTrailHelper auditTrailHelper, ItemLibraryHelper itemLibraryHelper, SearchAndReplacePage searchAndReplacePage, ProjectHelper projectHelper, ContentSearchPage contentSearchPage, SearchReplaceHelper searchReplaceHelper, Spinners spinners)
    {
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _customItemHelper = customItemHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _searchReplaceHelper = searchReplaceHelper;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _searchAndReplacePage = searchAndReplacePage;
      _spinner = spinners;
    }

    [Given(@"the estimator creates few custom items")]
    public void GivenTheEstimatorCreatesFewCustomItems()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[0]);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItemsList[1]);
    }

    [Then(@"New item should replace the original item in audit trail")]
    public void ThenNewItemShouldReplaceTheOriginalItemInAuditTrail()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, customItemsList[6], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the count based Custom item should replace the count based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countCustomItem, 0);
    }

    [Then(@"the count based Custom item should replace the length based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedCustomItemShouldReplaceTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthCustomItem, 0);
    }

    [Then(@"the length based Item Library item should replace the count based Custom item in the Audit Trail")]
    [Then(@"the count based Item Library item should replace the count based Custom item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceTheCountBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceWithItemLibraryInTheAuditGrid(_scenarioRegionIndustry, _countItem02, 0);
    }

    [Then(@"the length based Item Library item should replace the count based Trade service item in the Audit Trail")]
    [Then(@"the count based Item Library item should replace the count based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceTheCountBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceWithItemLibraryInTheAuditGrid(_scenarioRegionIndustry, _countItem, 0);
    }

    [Then(@"the length based Item Library item should replace the length based Custom item in the Audit Trail")]
    [Then(@"the count based Item Library item should replace the length based Custom item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceTheLengthBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceWithItemLibraryInTheAuditGrid(_scenarioRegionIndustry, _lengthItem02, 0);
    }

    [Then(@"the length based Item Library item should replace the length based Trade service item in the Audit Trail")]
    [Then(@"the count based Item Library item should replace the length based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedItemLibraryItemShouldReplaceTheLengthBasedTradeServiceItemInTheAuditTrail()
    {
      VerifyAfterReplaceWithItemLibraryInTheAuditGrid(_scenarioRegionIndustry, _lengthItem, 0);
    }

    [Then(@"the count based Trade Service item should replace the count based Custom item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceTheCountBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem, 0);
    }

    [Then(@"the count based Trade Service item should replace the length based Custom item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldReplaceTheLengthBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthTradeServiceItem, 0);
    }

    [Then(@"the length based Trade Service item should replace the length based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceTheLengthBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _lengthTradeServiceItem02, 0);
    }

    [Then(@"the length based Trade Service item should replace the count based Custom item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldReplaceTheCountBasedCustomItemInTheAuditTrail()
    {
      VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, _countTradeServiceItem02, 0);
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

    [When(@"the estimator choose to replace the length based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace the count based Trade service item with length based Custom item")]
    [When(@"the estimator choose to replace the count based Trade service item with count based Custom item")]
    [When(@"the estimator choose to replace the length based Trade service item with count based Custom item")]
    public void WhenTheEstimatorChooseToReplaceTheCountBasedTradeServiceItemWithCountBasedCustomItem()
    {
      ReplaceItem(lineItemRowindex);
    }

    [When(@"the estimator choose to replace the length based Custom item with count based Item Library item")]
    [When(@"the estimator choose to replace the count based Custom item with count based Item Library item")]
    [When(@"the estimator choose to replace the length based Trade service item with count based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with count based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheCountBasedTradeServiceItemWithCountBasedItemLibraryItem()
    {
      ReplaceTradeServiceItemwithItemLibrary();
      _searchReplaceHelper.SearchForReplaceTradeService(naElecItem.Source, naElecItem.CatalogNumber);
    }

    [When(@"the estimator choose to replace the length based Trade service item with length based Item Library item")]
    [When(@"the estimator choose to replace the count based Trade service item with length based Item Library item")]
    [When(@"the estimator choose to replace the count based Custom item with length based Item Library item")]
    [When(@"the estimator choose to replace the length based Custom item with length based Item Library item")]
    public void WhenTheEstimatorChooseToReplaceTheLengthBasedCustomItemWithLengthBasedItemLibraryItem()
    {
      ReplaceTradeServiceItemwithItemLibrary();
      _searchReplaceHelper.SearchForReplaceTradeService(naElecLengthItem.Source, naElecLengthItem.CatalogNumber);
    }

    [When(@"the estimator choose to replace the count based Custom item with count based Trade Service item")]
    [When(@"the estimator choose to replace the length based Custom item with count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheLengthBasedCustomItemWithCountBasedTradeServiceItem()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon();
      _searchReplaceHelper.SearchForReplaceTradeService(naElecContent.Source, naElecContent.CatalogNumber);
    }

    [When(@"the estimator choose to replace the count based Custom item with length based Trade Service item")]
    [When(@"the estimator choose to replace the length based Custom item with length based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheLengthBasedCustomItemWithLengthBasedTradeServiceItem()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon();
      _searchReplaceHelper.SearchForReplaceTradeService(naElecTradeServiceItem.Source, naElecTradeServiceItem.CatalogNumber);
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
      _searchAndReplacePage.ClickOnLineItem(5);
      _searchAndReplacePage.ClickReplaceItemButton();
    }

    [When(@"the estimator selects an item to replace and click on replace icon")]
    public void WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon()
    {
      _auditTrailHelper.SelectAnItemToReplace(0);
    }

    #region private methods

    private void ReplaceItem(int lineItemRowindex)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon();
      WhenTheEstimatorNavigatesToCustomItemTabInSearchAndReplacePanel();
      _searchAndReplacePage.ClickOnLineItem(lineItemRowindex);
      _searchAndReplacePage.ClickReplaceItemButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void VerifyAfterReplaceInTheAuditGrid(string region, CustomItemsData customItemData, int lineItemRowindex)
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

    private void VerifyAfterReplaceWithItemLibraryInTheAuditGrid(string region, CustomItemsData customItemData, int lineItemRowindex)
    {
      _contentSearchPage.ClickLibraryLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(region, customItemData, lineItemRowindex);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    private void ReplaceTradeServiceItemwithItemLibrary()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon();
    }

    #endregion private methods
  }
}
