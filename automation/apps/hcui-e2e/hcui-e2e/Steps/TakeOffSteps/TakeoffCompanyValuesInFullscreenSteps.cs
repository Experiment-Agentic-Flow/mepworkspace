using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Helpers.Takeoff.Library.TradeService;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class TakeoffCompanyValuesInFullscreenSteps
  {
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private SummaryPage _summaryPage;
    private Spinners _spinner;
    private TradeServiceHelper _tradeServiceHelper;
    private EstimateLineItemData _netPriceCompanyValueForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[42];
    private EstimateLineItemData _laborCompanyValueForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[44];
    private EstimateLineItemData _initialValuesForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[45];
    private string _scenarioRegionIndustry;
    private string quantity = "  10  ";
    private int index = 0;
    public TakeoffCompanyValuesInFullscreenSteps(AssertHelper assertHelper, CommonHelper commonHelper, ItemLibraryHelper itemLibraryHelper,
      ProjectHelper projectHelper, SummaryPage summaryPage, Spinners spinner, TradeServiceHelper tradeServiceHelper)
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _summaryPage = summaryPage;
      _spinner = spinner;
      _tradeServiceHelper = tradeServiceHelper;
    }

    [Given(@"the estimator adds company value for net price for a Trade Service item")]
    public void GivenTheEstimatorAddsCompanyValueForNetPriceForATradeServiceItem()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_netPriceCompanyValueForTradeServiceItem, "netPrice", index, true, true);
    }

    [Given(@"the estimator adds company value for labor for a Trade Service item")]
    public void GivenTheEstimatorAddsCompanyValueForLaborForATradeServiceItem()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_laborCompanyValueForTradeServiceItem, "labor", index, true, true);
    }

    [When(@"the estimator searches for Trade Service item with company net price")]
    public void WhenTheEstimatorSearchesForTradeServiceItemWithCompanyNetPrice()
    {
      _tradeServiceHelper.SearchForContent(_netPriceCompanyValueForTradeServiceItem.Source, _netPriceCompanyValueForTradeServiceItem.CatalogNumber);
    }

    [When(@"the estimator takes off the Trade Service item with company net price")]
    public void WhenTheEstimatorTakesOffTheTradeServiceItemWithCompanyNetPrice()
    {
      _commonHelper.Takeoff(_netPriceCompanyValueForTradeServiceItem, quantity, true);
    }

    [When(@"the estimator searches for Trade Service item with company labor")]
    public void WhenTheEstimatorSearchesForTradeServiceItemWithCompanyLabor()
    {
      _tradeServiceHelper.SearchForContent(_laborCompanyValueForTradeServiceItem.Source, _laborCompanyValueForTradeServiceItem.CatalogNumber);
    }

    [When(@"the estimator takes off the Trade Service item with company labor")]
    public void WhenTheEstimatorTakesOffTheTradeServiceItemWithCompanyLabor()
    {
      _commonHelper.Takeoff(_laborCompanyValueForTradeServiceItem, quantity, true);
    }

    [Then(@"the Audit Trail Grid contains the Trade Service item with company net price")]
    public void ThenTheAuditTrailGridContainsTheTradeServiceItemWithCompanyNetPrice()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _netPriceCompanyValueForTradeServiceItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the Trade Service item with company labor")]
    public void ThenTheAuditTrailGridContainsTheTradeServiceItemWithCompanyLabor()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _laborCompanyValueForTradeServiceItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"selects the menu from Item Library-Trade Service (.*)")]
    public void ThenSelectsTheMenuFromItemLibrary_TradeService(string menu)
    {
      _commonHelper.SelectMenuFromMyContent(menu);
    }

    [Then(@"the estimator adds back the initial value for net price for a Trade Service item")]
    public void ThenTheEstimatorAddsBackTheInitialValueForNetPriceForATradeServiceItem()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_initialValuesForTradeServiceItem, "netPrice", index, true, true);
    }

    [Then(@"the estimator adds back the initial value for labor for a Trade Service item")]
    public void ThenTheEstimatorAddsBackTheInitialValueForLaborForATradeServiceItem()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_initialValuesForTradeServiceItem, "labor", index, true, true);
    }
  }
}
