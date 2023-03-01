using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.WBS;
using hcui_e2e.TestData.CustomItems;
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
  public class AddCustomItemWithWBSSteps
  {
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private CustomItemHelper _customItemHelper;
    private AuditTrailHelper _auditTrailHelper;
    private CustomItemPage _customItemPage;
    private WBSHelper _wbsHelper;
    private WBSComboAndSliderPage _wbsComboAndSliderPage;
    CustomItemsData _customItemWithWbs = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[4];
    CustomItemsData _customItemWithWbs1 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[5];
    public AddCustomItemWithWBSSteps(ScenarioContext scenarioContext, AuditTrailPage auditTrailPage, ContentSearchPage contentSearchPage,
      ProjectHelper projectHelper, CustomItemHelper customItemHelper, AuditTrailHelper auditTrailHelper, CustomItemPage customItemPage, WBSHelper wbsHelper, WBSComboAndSliderPage wbsComboAndSliderPage)
    {
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _customItemHelper = customItemHelper;
      _auditTrailHelper = auditTrailHelper;
      _customItemPage = customItemPage;
      _wbsHelper = wbsHelper;
      _wbsComboAndSliderPage = wbsComboAndSliderPage;
    }
  
    [When(@"the estimator creates and commits a custom item with WBS1")]
    public void WhenTheEstimatorCreatesAndCommitsACustomItemWithWBS1()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customItemWithWbs.itemDescription, _customItemWithWbs.catalogueNumber, _customItemWithWbs.itemIs, _customItemWithWbs.quantity, _customItemWithWbs.wbsTag, _customItemWithWbs.sizeOne, _customItemWithWbs.sizeTwo, _customItemWithWbs.sizeThree, _customItemWithWbs.itemType, _customItemWithWbs.manufacturer, _customItemWithWbs.price, _customItemWithWbs.labor);
    }
    [When(@"the estimator creates and commits a custom item with WBS2")]
    public void WhenTheEstimatorCreatesAndCommitsACustomItemWithWBS2()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customItemWithWbs1.itemDescription, _customItemWithWbs1.catalogueNumber, _customItemWithWbs1.itemIs, _customItemWithWbs1.quantity, _customItemWithWbs1.wbsTag, _customItemWithWbs1.sizeOne, _customItemWithWbs1.sizeTwo, _customItemWithWbs1.sizeThree, _customItemWithWbs1.itemType, _customItemWithWbs1.manufacturer, _customItemWithWbs1.price, _customItemWithWbs1.labor);
    }
    [Then(@"Line item is created with WBS values associated to it")]
    public void ThenLineItemIsCreatedWithWBSValuesAssociatedToIt()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, _customItemWithWbs, 0);
      _auditTrailPage.ClickCustomItemsLink();
      _customItemPage.ClickCreateButton();
      _wbsHelper.deleteWBSTag(_customItemWithWbs.wbsTag);
      _projectHelper.DeleteAllProjects();
    }
    [Then(@"WBS values are retained in the sliders across different takeoff")]
    public void ThenWBSValuesAreRetainedInTheSlidersAcrossDifferentTakeoff()
    {
      _customItemPage.ClickCreateButton();
      bool chipDisplayed = _wbsComboAndSliderPage.IsSelectedTagChipDisplayed(_customItemWithWbs1.wbsTag);
      Assert.True(chipDisplayed);
      _wbsHelper.deleteWBSTag(_customItemWithWbs1.wbsTag);
      _projectHelper.DeleteAllProjects();
    }
  }
}
