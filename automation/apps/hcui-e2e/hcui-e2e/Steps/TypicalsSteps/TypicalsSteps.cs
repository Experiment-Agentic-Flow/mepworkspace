using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Typicals;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.Typicals;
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
    public TypicalsSteps(AuditTrailPage auditTrailPage,ScenarioContext scenarioContext, ContentSearchPage contentSearchPage, ProjectHelper projectHelper, AssertHelper assertHelper,Spinners spinner,TypicalsHelper typicalsHelper,TypicalsPage typicalsPage,WaitHelper waitHelper)
    { 
      _auditTrailPage = auditTrailPage;
      _typicalsHelper = typicalsHelper;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _assertHelper = assertHelper;
      _typicalsPage = typicalsPage;
      _waitHelper = waitHelper;
      _spinner = spinner;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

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
  }
}
