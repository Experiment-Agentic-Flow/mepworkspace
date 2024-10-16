using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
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
  public class CompanyWBSSteps
  {
    private CommonHelper _commonHelper;
    private EstimateWBSHelper _estimateWbsHelper;
    private WBSPage _wbsPage;
    private AuditTrailPage _auditTrailPage;
    private EstimateItemsHelper _estimateItemsHelper;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private AssertHelper _assertHelper;
    private WaitHelper _waitHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private EstimateLineItemData _estimateItemWithCompanyWBS = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/WBSData.json"))[1];
    string takeoffItemWithWbsTag;
    string companyWbsAreaTag1;
    private List<EstimateLineItemData> WbsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/WBSData.json"));

    public CompanyWBSSteps(CommonHelper commonHelper, EstimateWBSHelper estimateWbsHelper, WBSPage wbsPage, AuditTrailPage auditTrailPage, EstimateItemsHelper estimateItemsHelper, ScenarioContext scenarioContext,ContentSearchPage contentSearchPage,ProjectHelper projectHelper,AssertHelper assertHelper, WaitHelper waitHelper)
    {
      _commonHelper = commonHelper;
      _estimateWbsHelper = estimateWbsHelper;
      _wbsPage = wbsPage;
      _auditTrailPage = auditTrailPage;
      _estimateItemsHelper = estimateItemsHelper;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _assertHelper = assertHelper;
      _waitHelper = waitHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _countBasedCustomItem.Area = _commonHelper.GenerateRandomValue();
      takeoffItemWithWbsTag = _commonHelper.GenerateRandomValue();
      companyWbsAreaTag1 = _commonHelper.GenerateRandomValue();
    }

    [Given(@"the estimator navigates to My Content - Work Breakdown")]
    public void GivenTheEstimatorNavigatesToMyContent_WorkBreakdown()
    {
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
    }

    [When(@"the estimator adds new tag in area category")]
    public void WhenTheEstimatorAddsNewTagInAreaCategory()
    {
      _estimateWbsHelper.AddWBSTag(_countBasedCustomItem.Area, 0);
    }

    [Then(@"tag should be added in the area category grid")]
    public void ThenTagShouldBeAddedInTheAreaCategoryGrid()
    {
      _estimateWbsHelper.AssertTagDisplayedInCategory(_countBasedCustomItem.Area);
      _estimateWbsHelper.DeleteWBSTag(_countBasedCustomItem.Area);
    }

    [Given(@"the estimator adds new tag in area category")]
    public void GivenTheEstimatorAddsNewTagInAreaCategory()
    {
      WhenTheEstimatorAddsNewTagInAreaCategory();
    }

    [When(@"the estimator deletes the tag")]
    public void WhenTheEstimatorDeletesTheTag()
    {
      _estimateWbsHelper.DeleteWBSTag(_countBasedCustomItem.Area);
    }

    [Then(@"tag should be deleted from the grid")]
    public void ThenTagShouldBeDeletedFromTheGrid()
    {
      _estimateWbsHelper.AssertTagNotDisplayedInCategory(_countBasedCustomItem.Area);
    }

    [When(@"the estimator takeoff a estimate item with wbs")]
    public void WhenTheEstimatorTakeoffAEstimateItemWithWbs()
    {
      _estimateWbsHelper.AddWBSTag(takeoffItemWithWbsTag,0);
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _estimateItemWithCompanyWBS, true, takeoffItemWithWbsTag);
    }

    [Then(@"estimate item displayed with right wbs in audit trail")]
    public void ThenEstimateItemDisplayedWithRightWbsInAuditTrail()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _waitHelper.PowerNap("large");
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _estimateItemWithCompanyWBS, 0,true, takeoffItemWithWbsTag);
      _projectHelper.DeleteAllProjects();
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _wbsPage.ClickAreaCategory();
      _estimateWbsHelper.DeleteWBSTag(takeoffItemWithWbsTag);
    }

    [Given(@"the estimator has created a company wbs,project and estimate")]
    public void GivenTheEstimatorHasCreatedACompanyWbsProjectAndEstimate()
    {
      _commonHelper.CommonStepsToCreateCompanyWBSProjectAndEstimate();
    }

    [Given(@"the estimator navigates to company wbs and adds new tag in area category")]
    public void GivenTheEstimatorNavigatesToCompanyWbsAndAddsNewTagInAreaCategory()
    {
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag(companyWbsAreaTag1,0);
    }

    [Then(@"company wbs is copied to estimate wbs")]
    public void ThenCompanyWbsIsCopiedToEstimateWbs()
    {
      _estimateWbsHelper.AssertTagDisplayedInCategory(companyWbsAreaTag1);
      _projectHelper.DeleteAllProjects();
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _wbsPage.ClickAreaCategory();
      _estimateWbsHelper.DeleteWBSTag(companyWbsAreaTag1);
    }

    [When(@"the estimator navigates to company wbs")]
    public void WhenTheEstimatorNavigatesToCompanyWbs()
    {
      GivenTheEstimatorNavigatesToMyContent_WorkBreakdown();
    }

    [When(@"the estimator navigates to company wbs and adds new tag in area category")]
    public void WhenTheEstimatorNavigatesToCompanyWbsAndAddsNewTagInAreaCategory()
    {
      GivenTheEstimatorNavigatesToCompanyWbsAndAddsNewTagInAreaCategory();
    }

    [Then(@"tag created in company wbs area category is not available in phase and system category")]
    public void ThenTagCreatedInCompanyWbsAreaCategoryIsNotAvailableInPhaseAndSystemCategory()
    {
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.NavigateToCategory(1);
      _estimateWbsHelper.AssertTagNotDisplayedInCategory(companyWbsAreaTag1);
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.NavigateToCategory(2);
      _estimateWbsHelper.AssertTagNotDisplayedInCategory(companyWbsAreaTag1);
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _wbsPage.ClickAreaCategory();
      _estimateWbsHelper.DeleteWBSTag(companyWbsAreaTag1);
    }

    [Then(@"the estimator adds same company wbs tag in phase and system category")]
    public void ThenTheEstimatorAddsSameCompanyWbsTagInPhaseAndSystemCategory()
    {
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag(companyWbsAreaTag1, 1);
      _estimateWbsHelper.AssertTagDisplayedInCategory(companyWbsAreaTag1);
      _estimateWbsHelper.DeleteWBSTag(companyWbsAreaTag1);
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag(companyWbsAreaTag1, 2);
      _estimateWbsHelper.AssertTagDisplayedInCategory(companyWbsAreaTag1);
      _estimateWbsHelper.DeleteWBSTag(companyWbsAreaTag1);
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _wbsPage.ClickAreaCategory();
      _estimateWbsHelper.DeleteWBSTag(companyWbsAreaTag1);
    }

    [Given(@"the estimator adds company wbs tag in area category")]
    public void GivenTheEstimatorAddsCompanyWbsTagInAreaCategory()
    {
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag(WbsDataList[2].Area, 0);
    }
  }
}
