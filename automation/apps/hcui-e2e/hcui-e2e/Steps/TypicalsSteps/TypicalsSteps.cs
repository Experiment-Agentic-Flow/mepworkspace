using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Helpers.Typicals;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.Typicals;
using hcui_e2e.Pages.WBS;
using hcui_e2e.Steps.TakeOffSteps;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TypicalsSteps
{
  [Binding]
  public class TypicalsSteps
  {
    private AuditTrailPage _auditTrailPage;
    private TypicalsHelper _typicalsHelper;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private AssertHelper _assertHelper;
    private Spinners _spinner;
    private TypicalsPage _typicalsPage;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private List<EstimateLineItemData> typicalsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Typicals.json"));
    private List<EstimateLineItemData> EstimateItemsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private List<EstimateLineItemData> WbsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/WBSData.json"));
    private WaitHelper _waitHelper;
    private CommonHelper _commonHelper;
    private WBSPage _wbsPage;
    private EstimateWBSHelper _estimateWbsHelper;
    private EditAuditTrail_Steps _editAuditTrail_Steps;
    public TypicalsSteps(AuditTrailPage auditTrailPage,ScenarioContext scenarioContext, ContentSearchPage contentSearchPage, EditAuditTrail_Steps editAuditTrail_Steps, ProjectHelper projectHelper, AssertHelper assertHelper,Spinners spinner,TypicalsHelper typicalsHelper,TypicalsPage typicalsPage,WaitHelper waitHelper, CommonHelper commonHelper, WBSPage wbsPage, EstimateWBSHelper estimateWbsHelper)
    { 
      _auditTrailPage = auditTrailPage;
      _typicalsHelper = typicalsHelper;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _assertHelper = assertHelper;
      _typicalsPage = typicalsPage;
      _waitHelper = waitHelper;
      _spinner = spinner;
      _commonHelper= commonHelper;
      _wbsPage = wbsPage;
      _estimateWbsHelper = estimateWbsHelper;
      _editAuditTrail_Steps = editAuditTrail_Steps;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Given(@"the estimator creates a typical")]
    [When(@"the estimator creates a typical")]
    public void WhenTheEstimatorCreatesATypical()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _typicalsHelper.CreateTypical(2, typicalsDataList[0]);
    }

    [Then(@"created typical should be displayed in audit trail grid")]
    public void ThenCreatedTypicalShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[0], 0);
    }

    [Then(@"items added to typicals doesn't exist in Audit Trail grid")]
    public void ThenItemsAddedToTypicalsDoesntExistInAuditTrailGrid()
    {
      Assert.Equal(1, _auditTrailPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator deletes an item from typical item grid")]
    public void WhenTheEstimatorDeletesAnItemFromTypicalItemGrid()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _typicalsHelper.DeleteItemFromTypicalItemsGrid(2, 0);
    }

    [Then(@"deleted item should not be displayed in typical item grid")]
    public void ThenDeletedItemShouldNotBeDisplayedInTypicalItemGrid()
    {
      _waitHelper.PowerNap("large");
      _typicalsHelper.AssertHelper_TypicalItemGrid(_scenarioRegionIndustry, EstimateItemsDataList[1], 0);
      _waitHelper.PowerNap("large");
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }
    [When(@"the estimator deletes an item from typical item grid and creats typical")]
    public void WhenTheEstimatorDeletesAnItemFromTypicalItemGridAndCreatsTypical()
    {
      WhenTheEstimatorDeletesAnItemFromTypicalItemGrid();
      _typicalsHelper.EnterTypicalNameAndSave(typicalsDataList[0]);
    }

    [Then(@"deleted item should be displayed in audit trail grid")]
    public void ThenDeletedItemShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, EstimateItemsDataList[0], 1);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator opens the typical dialog")]
    public void WhenTheEstimatorOpensTheTypicalDialog()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _typicalsHelper.SelectItemsAndClickTypicalIcon(2);
    }

    [When(@"the estimator deletes a typical")]
    public void WhenTheEstimatorDeletesATypical()
    {
      _editAuditTrail_Steps.WhenTheEstimatorSelectsTheItemInAuditTrailAndClickOnDeleteIcon();
    }

    [Then(@"company wbs tag should be listed in the workbreakdown dropdown")]
    public void ThenCompanyWbsTagShouldBeListedInTheWorkbreakdownDropdown()
    {
      _waitHelper.PowerNap("large");
      _typicalsPage.SelectWBSCategory("Area");
      bool value = _typicalsPage.IsWBSTagDisplayed(WbsDataList[2].Area);
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _wbsPage.ClickAreaCategory();
      _estimateWbsHelper.DeleteWBSTag(WbsDataList[2].Area);
    }

    [Then(@"estimate wbs tag should be listed in the workbreakdown dropdown")]
    public void ThenEstimateWbsTagShouldBeListedInTheWorkbreakdownDropdown()
    {
      _waitHelper.PowerNap("large");
      _typicalsPage.SelectWBSCategory("Area");
      bool value = _typicalsPage.IsWBSTagDisplayed(WbsDataList[3].Area);
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator creates a typical in an estimate")]
    public void GivenTheEstimatorCreatesATypicalInAnEstimate()
    {
      _commonHelper.CommonStepsToCreateATypicalInAnEstimate();
    }

    [When(@"the estimator adds an item to existing typical")]
    public void WhenTheEstimatorAddsAnItemToExistingTypical()
    {
      _typicalsHelper.AddItemToExistingTypical(1, typicalsDataList[1]);
    }

    [Then(@"typical should be updated in audit trail grid")]
    public void ThenTypicalShouldBeUpdatedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[1], 0);
    }

    [Then(@"deleted typical should not be displayed in audit trail grid")]
    public void ThenDeletedTypicalShouldNotBeDisplayedInAuditTrailGrid()
    {
      _editAuditTrail_Steps.ThenTheItemIsDeletedFromAuditTrail();
      _projectHelper.DeleteAllProjects();
    }

  }
}
