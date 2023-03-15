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
    private string _scenarioRegionIndustry;
    private ScenarioContext _scenarioContext;
    private AuditTrailPage _auditTrailPage;
    private CustomItemHelper _customItemHelper;
    private AuditTrailHelper _auditTrailHelper;
    private SearchAndReplacePage _searchAndReplacePage;
    private ProjectHelper _projectHelper;
    private ContentSearchPage _contentSearchPage;
    CustomItemsData _customLengthItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    CustomItemsData _customCountItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    CustomItemsData _searchReplaceCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[6];

    public SearchAndReplaceSteps(ScenarioContext scenarioContext,AuditTrailPage auditTrailPage,CustomItemHelper customItemHelper, AuditTrailHelper auditTrailHelper, SearchAndReplacePage searchAndReplacePage, ProjectHelper projectHelper,ContentSearchPage contentSearchPage)
    {
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _auditTrailPage = auditTrailPage;
      _customItemHelper = customItemHelper;
      _auditTrailHelper = auditTrailHelper;
      _searchAndReplacePage = searchAndReplacePage;
      _projectHelper = projectHelper;
      _contentSearchPage = contentSearchPage;
    }

    [Given(@"the estimator creates few custom items")]
    public void GivenTheEstimatorCreatesFewCustomItems()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customLengthItem);
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customCountItem);
    }

    [When(@"the estimator selects an item to replace and click on replace icon")]
    public void WhenTheEstimatorSelectsAnItemToReplaceAndClickOnReplaceIcon()
    {
      _auditTrailHelper.SelectAnItemToReplace(0);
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
      _searchAndReplacePage.ClickOnLineItem(1);
      _searchAndReplacePage.ClickReplaceItemButton();
    }

    [Then(@"New item should replace the original item in audit trail")]
    public void ThenNewItemShouldReplaceTheOriginalItemInAuditTrail()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, _searchReplaceCustomItem, 0);
      _projectHelper.DeleteAllProjects();
    }

  }
}
