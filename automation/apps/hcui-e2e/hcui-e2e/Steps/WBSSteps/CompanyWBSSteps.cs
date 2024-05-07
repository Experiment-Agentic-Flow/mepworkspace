using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.WBS;
using hcui_e2e.TestData;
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
    private NavigationMenuPage _navigationMenuPage;
    private CompanyWBSHelper _companyWBSHelper;
    private CompanyWBSPage _companyWBSPage;
    private ProjectHelper _projectHelper;
    private AuditTrailPage _auditTrailPage;
    private EstimateItemsHelper _estimateItemsHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];

    public CompanyWBSSteps(CommonHelper commonHelper, NavigationMenuPage navigationMenuPage, CompanyWBSHelper companyWBSHelper, CompanyWBSPage companyWBSPage, ProjectHelper projectHelper, AuditTrailPage auditTrailPage, EstimateItemsHelper estimateItemsHelper, ScenarioContext scenarioContext)
    {
      _commonHelper = commonHelper;
      _navigationMenuPage = navigationMenuPage;
      _companyWBSHelper = companyWBSHelper;
      _companyWBSPage = companyWBSPage;
      _projectHelper = projectHelper;
      _auditTrailPage = auditTrailPage;
      _estimateItemsHelper = estimateItemsHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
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

    [When(@"the estimator takeoff a count based custom item with wbs")]
    public void WhenTheEstimatorTakeoffACountBasedCustomItemWithWbs()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _countBasedCustomItem);
    }
  }
}
