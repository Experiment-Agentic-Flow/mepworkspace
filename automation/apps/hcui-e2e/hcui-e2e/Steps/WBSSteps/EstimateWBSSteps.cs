using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.WBS;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.WBSSteps
{
  [Binding]
  public class EstimateWBSSteps
  {
    private CommonHelper _commonHelper;
    private EstimateWBSHelper _estimateWbsHelper;
    private WBSPage _wbsPage;
    private AuditTrailPage _auditTrailPage;
    private EstimateItemsHelper _estimateItemsHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private AssertHelper _assertHelper;
    private WaitHelper _waitHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private EstimateLineItemData _estimateItemWithCompanyWBS = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/WBSData.json"))[1];
    private List<EstimateLineItemData> WbsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/WBSData.json"));
    string takeoffItemWithWbsTag;
    string estimateWbsAreaTag1;
    public EstimateWBSSteps(CommonHelper commonHelper, EstimateWBSHelper estimateWbsHelper, WBSPage wbsPage, AuditTrailPage auditTrailPage, EstimateItemsHelper estimateItemsHelper, ScenarioContext scenarioContext, NavigationMenuPage navigationMenuPage, ContentSearchPage contentSearchPage, ProjectHelper projectHelper, AssertHelper assertHelper, WaitHelper waitHelper)
    {
      _commonHelper = commonHelper;
      _estimateWbsHelper = estimateWbsHelper;
      _wbsPage = wbsPage;
      _auditTrailPage = auditTrailPage;
      _estimateItemsHelper = estimateItemsHelper;
      _navigationMenuPage = navigationMenuPage;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _assertHelper = assertHelper;
      _waitHelper = waitHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _countBasedCustomItem.Area = _commonHelper.GenerateRandomValue();
      takeoffItemWithWbsTag = _commonHelper.GenerateRandomValue();
      estimateWbsAreaTag1 = _commonHelper.GenerateRandomValue();
    }

    [When(@"the estimator navigates to estimate level wbs")]
    public void WhenTheEstimatorNavigatesToEstimateLevelWbs()
    {
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
    }
    
    [When(@"the estimator adds new estimate level wbs tag in area category")]
    public void WhenTheEstimatorAddsNewEstimateLevelWbsTagInAreaCategory()
    {
      _estimateWbsHelper.AddWBSTag(_countBasedCustomItem.Area, 0);
    }

    [Then(@"estimate level wbs tag should be added in the area category grid")]
    public void ThenEstimateLevelWbsTagShouldBeAddedInTheAreaCategoryGrid()
    {
      _estimateWbsHelper.AssertTagDisplayedInCategory(_countBasedCustomItem.Area);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator navigates to estimate level wbs and adds new tag in area category")]
    public void GivenTheEstimatorNavigatesToEstimateLevelWbsAndAddsNewTagInAreaCategory()
    {
      WhenTheEstimatorNavigatesToEstimateLevelWbs();
      WhenTheEstimatorAddsNewEstimateLevelWbsTagInAreaCategory();
    }

    [When(@"the estimator deletes estimate level wbs tag")]
    public void WhenTheEstimatorDeletesEstimateLevelWbsTag()
    {
      _estimateWbsHelper.DeleteWBSTag(_countBasedCustomItem.Area);
    }

    [Then(@"estimate level wbs tag should be deleted from the grid")]
    public void ThenEstimateLevelWbsTagShouldBeDeletedFromTheGrid()
    {
      _estimateWbsHelper.AssertTagNotDisplayedInCategory(_countBasedCustomItem.Area);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator takeoff an item with estimate level wbs")]
    public void WhenTheEstimatorTakeoffAnItemWithEstimateLevelWbs()
    {
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      _estimateWbsHelper.AddWBSTag(takeoffItemWithWbsTag,0);
      _navigationMenuPage.ClickTakeoffLink();
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _estimateItemWithCompanyWBS, true, takeoffItemWithWbsTag);
    }
    [Then(@"estimate item displayed with right estimate level wbs in audit trail")]
    public void ThenEstimateItemDisplayedWithRightEstimateLevelWbsInAuditTrail()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _waitHelper.PowerNap("large");
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _estimateItemWithCompanyWBS, 0, true, takeoffItemWithWbsTag);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator has created a project,estimate and navigates to estimate wbs")]
    public void WhenTheEstimatorHasCreatedAProjectEstimateAndNavigatesToEstimateWbs()
    {
      _commonHelper.CommonStepsToNavigateToEstimateWBS();
    }

    [When(@"the estimate clicks on area category")]
    public void WhenTheEstimateClicksOnAreaCategory()
    {
      _wbsPage.ClickAreaCategory();
    }

    [Given(@"the estimator created project,estimate and adds new tag in area category")]
    public void GivenTheEstimatorCreatedProjectEstimateAndAddsNewTagInAreaCategory()
    {
      WhenTheEstimatorHasCreatedAProjectEstimateAndNavigatesToEstimateWbs();
      _estimateWbsHelper.AddWBSTag(estimateWbsAreaTag1,0);
    }

    [Then(@"estimate wbs tag is not available in company wbs")]
    public void ThenEstimateWbsTagIsNotAvailableInCompanyWbs()
    {
      _estimateWbsHelper.AssertTagNotDisplayedInCategory(estimateWbsAreaTag1);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator created project,estimate and adds new tag in area category")]
    public void WhenTheEstimatorCreatedProjectEstimateAndAddsNewTagInAreaCategory()
    {
      GivenTheEstimatorCreatedProjectEstimateAndAddsNewTagInAreaCategory();
    }

    [Then(@"tag created in estimate wbs area category is not available in phase and system category")]
    public void ThenTagCreatedInEstimateWbsAreaCategoryIsNotAvailableInPhaseAndSystemCategory()
    {
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      _estimateWbsHelper.NavigateToCategory(1);
      _estimateWbsHelper.AssertTagNotDisplayedInCategory(estimateWbsAreaTag1);
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      _estimateWbsHelper.NavigateToCategory(2);
      _estimateWbsHelper.AssertTagNotDisplayedInCategory(estimateWbsAreaTag1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the estimator adds same tag in estimate wbs phase and system category")]
    public void ThenTheEstimatorAddsSameTagInEstimateWbsPhaseAndSystemCategory()
    {
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      _estimateWbsHelper.AddWBSTag(estimateWbsAreaTag1, 1);
      _estimateWbsHelper.AssertTagDisplayedInCategory(estimateWbsAreaTag1);
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      _estimateWbsHelper.AddWBSTag(estimateWbsAreaTag1, 2);
      _estimateWbsHelper.AssertTagDisplayedInCategory(estimateWbsAreaTag1);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator adds estimate wbs tag in area category")]
    public void GivenTheEstimatorAddsEstimateWbsTagInAreaCategory()
    {
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      _estimateWbsHelper.AddWBSTag(WbsDataList[3].Area, 0);
    }
  }
}
