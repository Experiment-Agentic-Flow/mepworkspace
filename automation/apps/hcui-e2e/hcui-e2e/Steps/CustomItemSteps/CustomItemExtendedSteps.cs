using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeoffSteps
{
  [Binding]
  public class CustomItemExtendedSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private CustomItemsData _customCountItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private CustomItemHelper _customItemHelper;
    private CustomItemPage _customItemPage;
    private CustomItemsData _editCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[2];
    private ProjectHelper _projectHelper;
    private CustomItemsData _reTakeoffCustomItemCountBasedAsCount = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/RetakeoffCustomItemsData.json"))[0];
    private CustomItemsData _reTakeoffCustomItemLengthBasedAsLength = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/RetakeoffCustomItemsData.json"))[1];
    private CustomItemsData _reTakeoffCustomItemCountBasedAsLength = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/RetakeoffCustomItemsData.json"))[2];
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;

    public CustomItemExtendedSteps(AssertHelper assertHelper, ScenarioContext scenarioContext, CustomItemPage customItemPage,
      AuditTrailPage auditTrailPage, ContentSearchPage contentSearchPage,
      ProjectHelper projectHelper, CustomItemHelper customItemHelper, AuditTrailHelper auditTrailHelper, Spinners spinner)
    {
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _customItemHelper = customItemHelper;
      _customItemPage = customItemPage;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinner;
    }

    [Given(@"the estimator creates a custom item")]
    public void GivenTheEstimatorCreatesACustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customCountItem);
    }

    [Then(@"the custom item is committed again in audit trail")]
    public void ThenTheCustomItemIsCommittedAgainInAuditTrail()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      Assert.Equal(2, _auditTrailPage.ReturnNoOfRowsInGrid());
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _reTakeoffCustomItemCountBasedAsCount, 0);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _customCountItem, 1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item is deleted from audit trail")]
    public void ThenTheCustomItemIsDeletedFromAuditTrail()
    {
      Assert.Equal(0, _auditTrailPage.ReturnNoOfRowsInGrid());
    }

    [Then(@"the custom item is deleted in custom items page")]
    public void ThenTheCustomItemIsDeletedInCustomItemsPage()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _customItemPage.WaitForCatalogNumberHeaderToBeVisible();
      Assert.Equal(0, _customItemPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item values are updated in audit trail page grid")]
    public void ThenTheCustomItemValuesAreUpdatedInAuditTrailPageGrid()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editCustomItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item values are updated in custom items page grid")]
    public void ThenTheCustomItemValuesAreUpdatedInCustomItemsPageGrid()
    {
      _customItemHelper.CheckCustomItemInCustomItemGrid(_scenarioRegionIndustry, _editCustomItem, 0);
    }

    [When(@"the estimator edits custom item values")]
    public void WhenTheEstimatorEditsCustomItemValues()
    {
      _customItemHelper.UpdateCustomItem(_editCustomItem);
    }

    [When(@"the estimator navigates to audit trail")]
    public void WhenTheEstimatorNavigatesToAuditTrail()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }

    [When(@"the estimator selects a custom item and click on takeoff button enters quantity to retakeoff item")]
    public void WhenTheEstimatorSelectsACustomItemAndClickOnTakeoffButtonEntersQuantityToRetakeoffItem()
    {
      _customItemHelper.RetakeoffCustomItem( 1, _reTakeoffCustomItemCountBasedAsCount.itemDescription, _reTakeoffCustomItemCountBasedAsCount.itemIs, _reTakeoffCustomItemCountBasedAsCount.quantity);
    }

    [When(@"the estimator selects the custom item and click on delete icon")]
    public void WhenTheEstimatorSelectsTheCustomItemAndClickOnDeleteIcon()
    {
      _auditTrailHelper.DeleteItemFromAuditTrail(0);
    }

    [Given(@"the estimator retakeoff count based custom item as count based")]
    public void GivenTheEstimatorRetakeoffCountBasedCustomItemAsCountBased()
    {
      _customItemHelper.RetakeoffCustomItem(2, _reTakeoffCustomItemCountBasedAsCount.itemDescription, _reTakeoffCustomItemCountBasedAsCount.itemIs, _reTakeoffCustomItemCountBasedAsCount.quantity);
    }

    [Given(@"the estimator retakeoff length based custom item as length based")]
    public void GivenTheEstimatorRetakeoffLengthBasedCustomItemAsLengthBased()
    {
      _customItemHelper.RetakeoffCustomItem(2, _reTakeoffCustomItemLengthBasedAsLength.itemDescription, _reTakeoffCustomItemLengthBasedAsLength.itemIs,_reTakeoffCustomItemLengthBasedAsLength.quantity);
    }

    [Given(@"the estimator retakeoff count based custom item as length based")]
    public void GivenTheEstimatorRetakeoffCountBasedCustomItemAsLengthBased()
    {
      _customItemHelper.RetakeoffCustomItem(2, _reTakeoffCustomItemCountBasedAsLength.itemDescription, _reTakeoffCustomItemCountBasedAsLength.itemIs, _reTakeoffCustomItemCountBasedAsLength.quantity);
    }

  }
}
