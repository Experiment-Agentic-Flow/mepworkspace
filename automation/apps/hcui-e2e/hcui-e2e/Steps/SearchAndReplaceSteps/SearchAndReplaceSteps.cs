using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.SearchAndReplace;
using hcui_e2e.TestData.CustomItems;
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
    private CustomItemHelper _customItemHelper;
    private CustomItemsData _countCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[8];
    private CustomItemsData _countCustomItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[11];
    private CustomItemsData _lengthCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[9];
    private CustomItemsData _lengthCustomItem02 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[10];
    private int lineItemRowindex = 0;
    private List<CustomItemsData> customItemsList = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private SearchAndReplacePage _searchAndReplacePage;
    private string _scenarioRegionIndustry;

    public SearchAndReplaceSteps(AssertHelper assertHelper, ScenarioContext scenarioContext, AuditTrailPage auditTrailPage, CustomItemHelper customItemHelper, AuditTrailHelper auditTrailHelper, SearchAndReplacePage searchAndReplacePage, ProjectHelper projectHelper, ContentSearchPage contentSearchPage)
    {
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _customItemHelper = customItemHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _searchAndReplacePage = searchAndReplacePage;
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
    }

    private void VerifyAfterReplaceInTheAuditGrid(string region, CustomItemsData customItemData, int lineItemRowindex)
    {
      _auditTrailPage.ClickCustomItemsLink();
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(region, customItemData, lineItemRowindex);
      _projectHelper.DeleteAllProjects();
    }

    #endregion private methods
  }
}
