using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Helpers.Typicals;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.NavigationMenu;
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
    private WaitHelper _waitHelper;
    private CommonHelper _commonHelper;
    private WBSPage _wbsPage;
    private EstimateWBSHelper _estimateWbsHelper;
    private NavigationMenuPage _navigationMenuPage;
    private AuditTrailHelper _auditTrailHelper;
    string wbsAreaTag;
    public TypicalsSteps(AuditTrailPage auditTrailPage,ScenarioContext scenarioContext, ContentSearchPage contentSearchPage, EditAuditTrail_Steps editAuditTrail_Steps, ProjectHelper projectHelper, AssertHelper assertHelper,Spinners spinner,TypicalsHelper typicalsHelper,TypicalsPage typicalsPage,WaitHelper waitHelper, CommonHelper commonHelper, WBSPage wbsPage, EstimateWBSHelper estimateWbsHelper, NavigationMenuPage navigationMenuPage,AuditTrailHelper auditTrailHelper)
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
      _navigationMenuPage = navigationMenuPage;
      _auditTrailHelper = auditTrailHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      wbsAreaTag = _commonHelper.GenerateRandomValue();
    }

    [When(@"the estimator select items and open create typical dialog")]
    public void WhenTheEstimatorSelectItemsAndOpenCreateTypicalDialog()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _typicalsHelper.SelectItemsAndOpenCreateTypicalDialog(2);
    }

    [Given(@"the estimator creates typical with name")]
    public void GivenTheEstimatorCreatesTypicalWithName()
    {
      WhenTheEstimatorSelectItemsAndOpenCreateTypicalDialog();
      _typicalsHelper.CreateTypicalOnlyWithName(typicalsDataList[0]);
    }

    [When(@"the estimator select a typical and open edit typical dialog")]
    public void WhenTheEstimatorSelectATypicalAndOpenEditTypicalDialog()
    {
      _typicalsHelper.SelectTypicalAndOpenEditTypicalDialog(0);
    }

    [Then(@"selected items should be displayed correctly in create typical items grid")]
    public void ThenSelectedItemsShouldBeDisplayedCorrectlyInCreateTypicalItemsGrid()
    {
      _waitHelper.PowerNap("large");
      _typicalsHelper.AssertHelper_TypicalItemGrid(_scenarioRegionIndustry, EstimateItemsDataList[0], 0);
      _typicalsHelper.AssertHelper_TypicalItemGrid(_scenarioRegionIndustry, EstimateItemsDataList[1], 1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"selected items should be displayed correctly in edit typical items grid")]
    public void ThenSelectedItemsShouldBeDisplayedCorrectlyInEditTypicalItemsGrid()
    {
      _waitHelper.PowerNap("large");
      _typicalsHelper.AssertHelper_TypicalItemGrid(_scenarioRegionIndustry, EstimateItemsDataList[1], 0);
      _typicalsHelper.AssertHelper_TypicalItemGrid(_scenarioRegionIndustry, EstimateItemsDataList[0], 1);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator deletes an item from typical item grid")]
    public void WhenTheEstimatorDeletesAnItemFromTypicalItemGrid()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _typicalsHelper.SelectItemsAndOpenCreateTypicalDialog(2);
      _typicalsHelper.DeleteItemFromTypicalItemsGrid(0);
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

    [When(@"the estimator deletes an item from typical item grid and creates typical")]
    public void WhenTheEstimatorDeletesAnItemFromTypicalItemGridAndCreatesTypical()
    {
      WhenTheEstimatorDeletesAnItemFromTypicalItemGrid();
      _typicalsHelper.CreateTypicalOnlyWithName(typicalsDataList[0]);
    }

    [Then(@"deleted item should be displayed in audit trail grid")]
    public void ThenDeletedItemShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, EstimateItemsDataList[0], 1);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator adds company wbs tag and creates an estimate with items in full screen")]
    public void GivenTheEstimatorAddsCompanyWbsTagAndCreatesAnEstimateWithItemsInFullScreen()
    {
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag(wbsAreaTag, 0);
      _commonHelper.CommonStepsToCreateEstimateAndTakeoffCustomItemsInFullscreen();
    }

    [Given(@"the estimator creates a typical")]
    [When(@"the estimator creates a typical")]
    public void WhenTheEstimatorCreatesATypical()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _typicalsHelper.CreateTypical(2, typicalsDataList[0], wbsAreaTag);
    }

    [Given(@"the estimator creates an estimate,items and typical in full screen")]
    public void GivenTheEstimatorCreatesAnEstimateItemsAndTypicalInFullScreen()
    {
      GivenTheEstimatorCreatesAnEstimateWithWbsTagAndItemsInFullScreen();
      WhenTheEstimatorCreatesATypical();
    }

    [Given(@"the estimator creates an estimate with wbs tag and items in full screen")]
    public void GivenTheEstimatorCreatesAnEstimateWithWbsTagAndItemsInFullScreen()
    {
      _commonHelper.CommonStepsToCreateEstimateAndTakeoffCustomItemsInFullscreen();
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      _estimateWbsHelper.AddWBSTag(wbsAreaTag, 0);
      _navigationMenuPage.ClickTakeoffLink();
    }

    [Then(@"created typical should be displayed in audit trail grid")]
    public void ThenCreatedTypicalShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[0], 0);
    }

    [Then(@"items added to typicals with quantity for company wbs tag doesn't exist in Audit Trail grid")]
    public void ThenItemsAddedToTypicalsWithQuantityForCompanyWbsTagDoesntExistInAuditTrailGrid()
    {
      Assert.Equal(1, _auditTrailPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _wbsPage.ClickAreaCategory();
      _estimateWbsHelper.DeleteWBSTag(wbsAreaTag);
    }

    [Then(@"items added to typicals doesn't exist in Audit Trail grid")]
    public void ThenItemsAddedToTypicalsDoesntExistInAuditTrailGrid()
    {
      Assert.Equal(1, _auditTrailPage.ReturnNoOfRowsInGrid());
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

    [When(@"the estimator deletes a typical")]
    public void WhenTheEstimatorDeletesATypical()
    {
      _auditTrailHelper.ClickAuditTrailAndWait();
      _auditTrailHelper.DeleteItemFromAuditTrail(0);
    }

    [Then(@"deleted typical should not be displayed in audit trail grid")]
    public void ThenDeletedTypicalShouldNotBeDisplayedInAuditTrailGrid()
    {
      Assert.Equal(0, _auditTrailPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
    }
  }
}
