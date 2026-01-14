using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Helpers.SearchReplace;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Helpers.Takeoff.Library.TradeService;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class TakeoffCompanyValuesInFullscreenSteps
  {
    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private AssembliesHelper _assemblyLibraryHelper;
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private CommonHelper _commonHelper;
    private EstimateHelper _estimateHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private SearchReplaceHelper _searchReplaceHelper;
    private SummaryHelper _summaryHelper;
    private SummaryPage _summaryPage;
    private Spinners _spinner;
    private FavoritesListsPage _newFavoritesListsPage;
    private TradeServiceHelper _tradeServiceHelper;
    private NavigationMenuPage _navigationMenuPage;
    private EstimateLineItemData _AssemblyCompanyNetPrice = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[56];
    private EstimateLineItemData _AssemblyCompanyNecaLabor = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[64];
    private EstimateLineItemData _countBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private EstimateLineItemData _editCompanyLaborToUserLaborForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[64];
    private EstimateLineItemData _editCompanyNetPriceToUserPriceForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[63];
    private EstimateLineItemData _editNetPrice = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[21];
    private EstimateLineItemData _laborTradeServiceItemInSummary = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[70];
    private EstimateLineItemData _netPriceTradeServiceItemInSummary = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[69];
    private EstimateLineItemData _tradeServicePriceTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[78];
    private EstimateLineItemData _naElecCountBasedTradeServiceItem1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[19];
    private readonly ScenarioContext _scenarioContext;
    private EstimateLineItemData _tradeServicePriceTradeServiceItemInSummary = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[66];
    private EstimateLineItemData _TrimbleAssemblyLabor = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[71];
    private EstimateLineItemData _TrimbleAssemblyNecaLabor = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[72];
    private EstimateLineItemData _netPriceCompanyValueForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[42];
    private EstimateLineItemData _laborCompanyValueForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[44];
    private EstimateLineItemData _laborCompanyValueForTradeServiceItemWithNecaNormalLabor = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[73];
    private EstimateLineItemData _laborCompanyValueForTrimbleAssemblyItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[70];
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private EstimateLineItemData _laborSummaryValueForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[83];
    private EstimateLineItemData _initialValuesForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[45];
    private List<EstimateLineItemData> searchReplaceSingleInstanceItemsList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"));
    private string _scenarioRegionIndustry;
    private string quantity = "  10  ";
    private string quantityAssembly = "  1  ";
    private int index = 0;

    public TakeoffCompanyValuesInFullscreenSteps(AssembliesHelper assemblyLibraryHelper, AssembliesHelper assembliesHelper, AssertHelper assertHelper, AuditTrailHelper auditTrailHelper, CommonHelper commonHelper, EstimateHelper estimateHelper, ItemLibraryHelper itemLibraryHelper,
      NavigationMenuPage navigationMenuPage, FavoritesListsPage newFavoritesListsPage,
    ProjectHelper projectHelper, SummaryHelper summaryHelper, SummaryPage summaryPage, Spinners spinner, TradeServiceHelper tradeServiceHelper, SearchReplaceHelper searchReplaceHelper, ScenarioContext scenarioContext)
    {
      _assembliesHelper = assembliesHelper;
      _assemblyLibraryHelper = assemblyLibraryHelper;
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _commonHelper = commonHelper;
      _estimateHelper = estimateHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _navigationMenuPage = navigationMenuPage;
      _newFavoritesListsPage = newFavoritesListsPage;
      _projectHelper = projectHelper;
      _searchReplaceHelper = searchReplaceHelper;
      _scenarioContext = scenarioContext;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;
      _spinner = spinner;
      _tradeServiceHelper = tradeServiceHelper;
      _scenarioContext = scenarioContext;
    }

    [Given(@"the estimator adds company value for net price for a count based Trade Service item")]
    [Given(@"the estimator adds company value for net price for a Trade Service item")]
    public void GivenTheEstimatorAddsCompanyValueForNetPriceForATradeServiceItem()
    {
      _scenarioContext["InitialItemDetails"] = _initialValuesForTradeServiceItem;
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_netPriceCompanyValueForTradeServiceItem, "netPrice", index, true, true);
    }

    [Given(@"the estimator adds company value for labor for a Trade Service item")]
    [Given(@"the estimator adds company value for labor for a count based Trade Service item")]
    public void GivenTheEstimatorAddsCompanyValueForLaborForACountBasedTradeServiceItem()
    {
      _scenarioContext["InitialItemDetails"] = _initialValuesForTradeServiceItem;
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_laborCompanyValueForTradeServiceItem, "labor", index, true, true);
    }

    [Given(@"the estimator creates an Assembly Library with a Trade Service item with company net price")]
    public void GivenTheEstimatorCreatesAnAssemblyLibraryWithATradeServiceItemWithCompanyNetPrice()
    {
      _newFavoritesListsPage.ClickMyContentMenu();
      _navigationMenuPage.ClickAssemblyLibraryLink();
      _assemblyLibraryHelper.CreateAssemblyInEstimationWithCompanyValueItem(_assemblyBuilderData.folderUniqueName, 0, _assemblyBuilderData.assemblyNameHCUI, _netPriceCompanyValueForTradeServiceItem.CatalogNumber, _netPriceCompanyValueForTradeServiceItem.CatalogNumber);
    }

    [Given(@"the estimator creates an Assembly Library with a Trade Service item with company labor")]
    public void GivenTheEstimatorCreatesAnAssemblyLibraryWithATradeServiceItemWithCompanyLabor()
    {
      _newFavoritesListsPage.ClickMyContentMenu();
      _navigationMenuPage.ClickAssemblyLibraryLink();
      _assemblyLibraryHelper.CreateAssemblyInEstimationWithCompanyValueItem(_assemblyBuilderData.folderUniqueName, 0, _assemblyBuilderData.assemblyNameHCUI, _laborCompanyValueForTradeServiceItem.CatalogNumber, _laborCompanyValueForTradeServiceItem.CatalogNumber);
    }

    [Given(@"the estimator adds company value for labor for a Trade Service item specific to a Trimble Assembly")]
    public void GivenTheEstimatorAddsCompanyValueForLaborForATradeServiceItemSpecificToATrimbleAssembly()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_laborCompanyValueForTrimbleAssemblyItem, "labor", index, true, true);
    }

    [Given(@"the estimator edits labor in Summary")]
    public void GivenTheEstimatorEditsLaborInSummary()
    {
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
      _summaryHelper.UpdateLabor(_laborSummaryValueForTradeServiceItem.Labor, 1, false);
      _summaryPage.IsNotificationDisplayed(_laborSummaryValueForTradeServiceItem.Notification);
    }

    [Given(@"the estimator edits net price in Summary")]
    public void GivenTheEstimatorEditsNetPriceInSummary()
    {
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
      _summaryHelper.UpdateNetPrice(_netPriceCompanyValueForTradeServiceItem.NetPrice, 1, false);
      _summaryPage.IsNotificationDisplayed(_netPriceCompanyValueForTradeServiceItem.Notification);
    }

    [When(@"the estimator searches for Trade Service item with company net price")]
    public void WhenTheEstimatorSearchesForTradeServiceItemWithCompanyNetPrice()
    {
      _tradeServiceHelper.SearchForContent(_netPriceCompanyValueForTradeServiceItem.Source, _netPriceCompanyValueForTradeServiceItem.CatalogNumber);
    }

    [When(@"the estimator creates an estimate and takeoff a Favorite with an item with company labor")]
    [When(@"the estimator creates an estimate and takeoff a Favorite with an item with company net price")]
    public void WhenTheEstimatorCreatesAnEstimateAndTakeoffAFavoriteWithAnItemWithCompanyNetPrice()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInFullscreen(true);
    }

    [Given(@"the estimator creates an estimate and takeoff a Trade Service item")]
    public void GivenTheEstimatorCreatesAnEstimateAndTakeoffATradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _tradeServiceHelper.SearchForContent(_netPriceCompanyValueForTradeServiceItem.Source, _netPriceCompanyValueForTradeServiceItem.CatalogNumber);
      _commonHelper.Takeoff(_netPriceCompanyValueForTradeServiceItem, quantity, true);
    }

    [Given(@"the estimator creates an estimate and takeoff a count based Trade Service item")]
    public void GivenTheEstimatorCreatesAnEstimateAndTakeoffACountBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _tradeServiceHelper.SearchForContent(_countBasedTradeServiceItem.Source, _countBasedTradeServiceItem.CatalogNumber);
      _commonHelper.Takeoff(_countBasedTradeServiceItem, quantity, false);
    }

    [Given(@"the estimator creates an estimate and takeoff a length based Trade Service item")]
    public void GivenTheEstimatorCreatesAnEstimateAndTakeoffALengthBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _tradeServiceHelper.SearchForContent(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      _commonHelper.Takeoff(_lengthBasedTradeService, quantity, false);
    }

    [Given(@"the estimator creates an estimate and takeoff a Trade Service item with company net price")]
    public void GivenTheEstimatorCreatesAnEstimateAndTakeoffATradeServiceItemWithCompanyNetPrice()
    {
      _commonHelper.CommonStepsToCreateAnEstimateAndTakeoffATradeServiceItemWithCompanyValues(_netPriceCompanyValueForTradeServiceItem);
    }

    [Given(@"the estimator creates an estimate and takeoff a Trade Service item with company labor")]
    public void GivenTheEstimatorCreatesAnEstimateAndTakeoffATradeServiceItemWithCompanyLabor()
    {
      _commonHelper.CommonStepsToCreateAnEstimateAndTakeoffATradeServiceItemWithCompanyValues(_laborCompanyValueForTradeServiceItem);
    }

    [When(@"the estimator choose to replace the Trade service item with company value net price Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheTradeServiceItemWithCompanyValueNetPriceTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, _netPriceCompanyValueForTradeServiceItem);
    }

    [When(@"the estimator choose to replace the length based Trade service item with company value labor count based Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheLengthBasedTradeServiceItemWithCompanyValueLaborCountBasedTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, _laborCompanyValueForTradeServiceItem);
    }

    [When(@"the estimator creates and estimate and takeoff an Assembly Library with an item with company net price")]
    public void WhenTheEstimatorCreatesAndEstimateAndTakeoffAnAssemblyLibraryWithAnItemWithCompanyNetPrice()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInFullscreenWithCompanyNetPrice();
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

    [When(@"the estimator creates and estimate with Neca Labor and takeoff an Assembly Library with an item with company labor")]
    public void WhenTheEstimatorCreatesAndEstimateWithNecaLaborAndTakeoffAnAssemblyLibraryWithAnItemWithCompanyLabor()
    {
      _commonHelper.CommonStepsTillNECANormalTakeOffWithoutDrawings();
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInFullscreenWithCompanyNetPrice(false);
    }

    [When(@"the estimator creates an estimate and takes off the Trimble Assembly with Company Labor")]
    public void WhenTheEstimatorCreatesAnEstimateAndTakesOffTheTrimbleAssemblyWithCompanyLabor()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInFullscreenWithLabor();
    }

    [When(@"the estimator creates an estimate with Neca Labor and takes off the Trimble Assembly with Company Labor")]
    public void WhenTheEstimatorCreatesAnEstimateWithNecaLaborAndTakesOffTheTrimbleAssemblyWithCompanyLabor()
    {
      _commonHelper.CommonStepsTillNECANormalTakeOffWithoutDrawings();
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInFullscreenWithLabor(false);
    }

    [When(@"the estimator updates the company net price with user net price in Summary")]
    public void WhenTheEstimatorUpdatesTheCompanyNetPriceWithUserNetPriceInSummary()
    {
      _summaryHelper.UpdateTheCompanyValueWithUserValueInSummary("netPrice");
    }

    [When(@"the estimator updates the company labor with user labor in Summary")]
    public void WhenTheEstimatorUpdatesTheCompanyLaborWithUserLaborInSummary()
    {
      _summaryHelper.UpdateTheCompanyValueWithUserValueInSummary("labor");
    }

    [Then(@"the Audit Trail Grid contains the Trade Service item with company net price")]
    public void ThenTheAuditTrailGridContainsTheTradeServiceItemWithCompanyNetPrice()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _netPriceCompanyValueForTradeServiceItem, 0, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
    }

    [When(@"the estimator retakeoff the same Trade Service item")]
    public void WhenTheEstimatorRetakeoffTheSameTradeServiceItem()
    {
      _estimateHelper.NavigateToAllEstimates();
      _estimateHelper.OpenEstimate();
      _tradeServiceHelper.SearchForContent(_netPriceCompanyValueForTradeServiceItem.Source, _netPriceCompanyValueForTradeServiceItem.CatalogNumber);
      _commonHelper.Takeoff(_netPriceCompanyValueForTradeServiceItem, quantity, true);
    }

    [Then(@"the Audit Trail Grid contains the Trade Service item with company labor")]
    public void ThenTheAuditTrailGridContainsTheTradeServiceItemWithCompanyLabor()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _laborCompanyValueForTradeServiceItem, 0, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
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

    [Then(@"the Audit Trail Grid contains the Assembly Library item with company net price")]
    public void ThenTheAuditTrailGridContainsTheAssemblyLibraryItemWithCompanyNetPrice()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _AssemblyCompanyNetPrice, 0, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
    }

    [Then(@"the Audit Trail Grid contains the Favorite item with company net price")]
    public void ThenTheAuditTrailGridContainsTheFavoriteItemWithCompanyNetPrice()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _netPriceCompanyValueForTradeServiceItem, 0, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
    }

    [Then(@"the Audit Trail Grid contains the Favorite item with company labor")]
    public void ThenTheAuditTrailGridContainsTheFavoriteItemWithCompanyLabor()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _laborCompanyValueForTradeServiceItem, 0, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
    }

    [Then(@"the count based Trade service item should be replaced with the company value net price count based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldBeReplacedWithTheCompanyValueNetPriceCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[31], 0);
    }

    [Then(@"the length based Trade service item should be replaced with the company value labor count based Trade service item in the Audit Trail")]
    public void ThenTheLengthBasedTradeServiceItemShouldBeReplacedWithTheCompanyValueLaborCountBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[32], 0);
    }

    [Then(@"the edited labor values are used in Audit Trail for the retakeoff item")]
    [Then(@"the edited net price values are used in Audit Trail for the retakeoff item")]
    public void ThenTheEditedLaborValuesAreUsedInAuditTrail()
    {
      _navigationMenuPage.ClickTakeoffLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 0 }, new List<int> { 1 });
    }

    [Then(@"the Summary and Audit Trail values are calculated using user price values")]
    public void ThenTheSummaryAndAuditTrailValuesAreCalculatedUsingUserPriceValues()
    {
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInSummmary(_scenarioRegionIndustry, _editCompanyNetPriceToUserPriceForTradeServiceItem);
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInAuditTrail(_scenarioRegionIndustry, _editCompanyNetPriceToUserPriceForTradeServiceItem, false, scrollRequired:false, scrollFullscreenAndSplitWindows: true);
    }

    [Then(@"the Summary and Audit Trail values are calculated using user labor values")]
    public void ThenTheSummaryAndAuditTrailValuesAreCalculatedUsingUserLaborValues()
    {
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInSummmary(_scenarioRegionIndustry, _editCompanyLaborToUserLaborForTradeServiceItem);
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInAuditTrail(_scenarioRegionIndustry, _editCompanyLaborToUserLaborForTradeServiceItem, false, scrollRequired: false, scrollFullscreenAndSplitWindows: true);
    }

    [Then(@"the original price values are used in Audit Trail and Summary")]
    public void ThenTheOriginalPriceValuesAreUsedInAuditTrailAndSummary()
    {
      _navigationMenuPage.ClickTakeoffLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _tradeServicePriceTradeServiceItem, 0, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _tradeServicePriceTradeServiceItem, 1, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
      _navigationMenuPage.ClickSummaryLink();
      _assertHelper.AssertHelper_SummaryGrid(_tradeServicePriceTradeServiceItemInSummary, 0);
    }

    [Then(@"the original labor values are used in Audit Trail and Summary")]
    public void ThenTheOriginalLaborValuesAreUsedInAuditTrailAndSummary()
    {
      _navigationMenuPage.ClickTakeoffLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _tradeServicePriceTradeServiceItem, 0, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _tradeServicePriceTradeServiceItem, 1, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
      _navigationMenuPage.ClickSummaryLink();
      _assertHelper.AssertHelper_SummaryGrid(_tradeServicePriceTradeServiceItemInSummary, 0);
    }

    [Then(@"the estimator deletes the Assembly")]
    public void ThenTheEstimatorDeletesTheAssembly()
    {
      _navigationMenuPage.ClickAssemblyLibraryLink();
      _assemblyLibraryHelper.DeleteAllFolders();
    }

    [Then(@"the Audit Trail Grid contains the Assembly Library item with company labor with Neca Labor")]
    public void ThenTheAuditTrailGridContainsTheAssemblyLibraryItemWithCompanyLaborWithNecaLabor()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _AssemblyCompanyNecaLabor, 0, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
    }

    [Then(@"the Audit Trail Grid contains the Trimble Assembly with company labor item")]
    public void ThenTheAuditTrailGridContainsTheTrimbleAssemblyWithCompanyLaborItem()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _TrimbleAssemblyLabor, 0, scrollRequired: false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
    }

    [Then(@"the Audit Trail Grid contains the Trimble Assembly with Neca labor")]
    public void ThenTheAuditTrailGridContainsTheTrimbleAssemblyWithNecaLabor()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _TrimbleAssemblyNecaLabor, 0,scrollRequired:false, necessaryToScrollRight: true, scrollFullscreenAndSplitWindows: true);
    }
  }
}
