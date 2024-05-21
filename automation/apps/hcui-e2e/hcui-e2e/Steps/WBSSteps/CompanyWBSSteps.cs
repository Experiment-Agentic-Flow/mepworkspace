using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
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
using Xunit;

namespace hcui_e2e.Steps.WBSSteps
{
  [Binding]
  public class CompanyWBSSteps
  {
    private CommonHelper _commonHelper;
    private CompanyWBSHelper _companyWBSHelper;
    private CompanyWBSPage _companyWBSPage;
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
    public CompanyWBSSteps(CommonHelper commonHelper, CompanyWBSHelper companyWBSHelper, CompanyWBSPage companyWBSPage, AuditTrailPage auditTrailPage, EstimateItemsHelper estimateItemsHelper, ScenarioContext scenarioContext,ContentSearchPage contentSearchPage,ProjectHelper projectHelper,AssertHelper assertHelper, WaitHelper waitHelper)
    {
      _commonHelper = commonHelper;
      _companyWBSHelper = companyWBSHelper;
      _companyWBSPage = companyWBSPage;
      _auditTrailPage = auditTrailPage;
      _estimateItemsHelper = estimateItemsHelper;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _assertHelper = assertHelper;
      _waitHelper = waitHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _countBasedCustomItem.WorkBreakdown = _commonHelper.GenerateRandomValue();
      takeoffItemWithWbsTag = _commonHelper.GenerateRandomValue();
    }
    [Given(@"the estimator navigates to My Content - Work Breakdown")]
    public void GivenTheEstimatorNavigatesToMyContent_WorkBreakdown()
    {
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
    }

    [When(@"the estimator adds new tag")]
    public void WhenTheEstimatorAddsNewTag()
    {
      _companyWBSHelper.AddWBSTag(_countBasedCustomItem.WorkBreakdown);
    }

    [Then(@"tag should be added in the grid")]
    public void ThenTagShouldBeAddedInTheGrid()
    {
      bool value = _companyWBSPage.IsTagDisplayedInGrid(_countBasedCustomItem.WorkBreakdown);
      Assert.True(value);
      _companyWBSHelper.DeleteWBSTag(_countBasedCustomItem.WorkBreakdown);
    }
    [Given(@"the estimator adds new tag")]
    public void GivenTheEstimatorAddsNewTag()
    {
      WhenTheEstimatorAddsNewTag();
    }

    [When(@"the estimator deletes the tag")]
    public void WhenTheEstimatorDeletesTheTag()
    {
      _companyWBSHelper.DeleteWBSTag(_countBasedCustomItem.WorkBreakdown);
    }

    [Then(@"tag should be deleted from the grid")]
    public void ThenTagShouldBeDeletedFromTheGrid()
    {
      bool value = _companyWBSPage.IsTagDisplayedInGrid(_countBasedCustomItem.WorkBreakdown);
      Assert.False(value);
    }
    [When(@"the estimator takeoff a estimate item with wbs")]
    public void WhenTheEstimatorTakeoffAEstimateItemWithWbs()
    {
      _companyWBSHelper.AddWBSTag(takeoffItemWithWbsTag);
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
      _companyWBSPage.ClickCategory();
      _companyWBSHelper.DeleteWBSTag(takeoffItemWithWbsTag);
    }
  }
}
