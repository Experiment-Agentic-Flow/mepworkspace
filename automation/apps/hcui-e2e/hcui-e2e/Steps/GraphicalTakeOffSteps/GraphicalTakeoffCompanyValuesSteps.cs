using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.DrawingHelper;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Helpers.SearchReplace;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Helpers.Takeoff.Library.TradeService;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.GraphicalTakeOffSteps
{
  [Binding]
  public class GraphicalTakeoffCompanyValuesSteps
  {
    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private Helpers.Assemblies.AssembliesHelper _assemblyLibraryHelper;
    private Helpers.Assemblies.AssembliesHelper _assembliesHelper;
    private AuditTrailPage _auditTrailPage;
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private DrawingHelper _hcuiDrawingHelper;
    private DrawingsHelper _lcuiDrawingHelper;
    private EstimateHelper _estimateHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private FavoritesListsPage _newFavoritesListsPage;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private readonly ScenarioContext _scenarioContext;
    private SearchReplaceHelper _searchReplaceHelper;
    private SummaryHelper _summaryHelper;
    private SummaryPage _summaryPage;
    private Spinners _spinner;
    private TradeServiceHelper _tradeServiceHelper;
    private EstimateLineItemData _AssemblyCompanyDiscountMultiplier = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[57];
    private EstimateLineItemData _AssemblyCompanyTrimbleLabor = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[65];
    private DrawingData canvasDrawing = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];
    private DefaultDrawingScales scale = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[2];
    private EstimateLineItemData _discountMultiplierCompanyValueForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[43];
    private EstimateLineItemData _discountMultiplierCompanyValueForTradeServiceItemInAuditTrail = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[79];
    private EstimateLineItemData _discountMultiplierCompanyValueForTradeServiceItemInSummary = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[67];
    private EstimateLineItemData _discountMultiplierCompanyValueForLengthBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[86];
    private EstimateLineItemData _laborCompanyValueForLengthBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[88];
    private EstimateLineItemData _initialValuesForLengthBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[87];
    private List<EstimateLineItemData> searchReplaceSingleInstanceItemsList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/SearchReplaceAssertion/SearchReplaceSingleInstance.json"));
    private EstimateLineItemData _discountMultiplierTradeServiceItemInSummary = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[71];
    private EstimateLineItemData _editCompanyDiscountMultiplierToUserDiscountMultiplierForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[65];
    private EstimateLineItemData _laborCompanyValueForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[44];
    private EstimateLineItemData _laborCompanyValueForTradeServiceItemWithNecaLabor = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[46];
    private EstimateLineItemData _laborCompanyValueForTradeServiceItemInAuditTrailForNECAEstimate = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[80];
    private EstimateLineItemData _laborCompanyValueForTradeServiceItemInSummaryForNECAEstimate = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[68];
    private EstimateLineItemData _laborForTradeServiceItemInSummary = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[72];
    private EstimateLineItemData _laborValueForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[84];
    private EstimateLineItemData _initialValuesForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[45];
    private EstimateLineItemData _netPriceValueForTradeServiceItemForTrimbleAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[58];
    private EstimateLineItemData _NECANormalLengthBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[89];
    private EstimateLineItemData _trimbleAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[59];
    private EstimateLineItemData _initialValuesTradeServiceItemForTrimbleAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[60];
    private string _scenarioRegionIndustry;
    private string quantity = "  10  ";
    private int index = 0;

    public GraphicalTakeoffCompanyValuesSteps(Helpers.Assemblies.AssembliesHelper assemblyLibraryHelper, Helpers.Assemblies.AssembliesHelper assembliesHelper, AuditTrailPage auditTrailPage, AssertHelper assertHelper, CommonHelper commonHelper, EstimateHelper estimateHelper,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper, FavoritesListsPage newFavoritesListsPage,
    GraphicalTakeOffHelper graphicalTakeOffHelper, DrawingHelper hcuiDrawingHelper,
      DrawingsHelper lcuiDrawingsHelper, ItemLibraryHelper itemLibraryHelper, NavigationMenuPage navigationMenuPage,
      ProjectHelper projectHelper, ScenarioContext scenarioContext, SearchReplaceHelper searchReplaceHelper, SummaryHelper summaryHelper, SummaryPage summaryPage, Spinners spinner, TradeServiceHelper tradeServiceHelper)
    {
      _assembliesHelper = assembliesHelper;
      _assemblyLibraryHelper = assemblyLibraryHelper;
      _auditTrailPage = auditTrailPage;
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _estimateHelper = estimateHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _hcuiDrawingHelper = hcuiDrawingHelper;
      _newFavoritesListsPage = newFavoritesListsPage;
      _itemLibraryHelper = itemLibraryHelper;
      _lcuiDrawingHelper = lcuiDrawingsHelper;
      _navigationMenuPage = navigationMenuPage;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _searchReplaceHelper = searchReplaceHelper;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;
      _spinner = spinner;
      _tradeServiceHelper = tradeServiceHelper;
    }

    [Given(@"the estimator adds company value for discount multiplier for a Trade Service item")]
    public void GivenTheEstimatorAddsCompanyValueForDiscountMultiplierForATradeServiceItem()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_discountMultiplierCompanyValueForTradeServiceItem, "discountMultiplier", index, true, true);
    }

    [Given(@"the estimator adds company value for labor for a Trade Service item with Neca Labor")]
    public void GivenTheEstimatorAddsCompanyValueForLaborForATradeServiceItemWithNecaLabor()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_laborCompanyValueForTradeServiceItem, "labor", index, true, true);
    }

    [Given(@"the estimator creates an estimate with NECA labor and takes off in canvas a length based Trade Service item")]
    public void GivenTheEstimatorCreatesAnEstimateWithNECALaborAndTakesOffInCanvasALengthBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsToTakeoffATradeServiceItemInGraphical(_initialValuesForLengthBasedTradeServiceItem, false, true);
    }

    [Given(@"the estimator creates an estimate with NECA labor and takes off in canvas a Trade Service item")]
    public void GivenTheEstimatorCreatesAnEstimateWithNECALaborAndTakesOffInCanvasATradeServiceItem()
    {
      _commonHelper.CommonStepsToTakeoffATradeServiceItemInGraphical(_initialValuesForTradeServiceItem, false, true);
    }

    [Given(@"the estimator creates a project, estimate with Neca labor and uploads a drawing")]
    public void GivenTheEstimatorCreatesAProjectEstimateWithNecaLaborAndUploadsADrawing()
    {
      _commonHelper.CommonStepsTillNECANormalTakeOffWithDrawings();
      _lcuiDrawingHelper.UploadAnyDrawing(canvasDrawing.singlePageDrawing, FileExtension.Png);
      _lcuiDrawingHelper.WaitForDrawingToBeUploaded(canvasDrawing.singlePageDrawing);
      _hcuiDrawingHelper.ClickScaleDropdownSelectScale(0, scale.oneEighthToOne);
    }

    [Given(@"the estimator creates an Assembly Library with a Trade Service item with company discount multiplier")]
    public void GivenTheEstimatorCreatesAnAssemblyLibraryWithATradeServiceItemWithCompanyDiscountMultiplier()
    {
      _newFavoritesListsPage.ClickMyContentMenu();
      _navigationMenuPage.ClickAssemblyLibraryLink();
      _assembliesHelper.CreateAssemblyInEstimationWithCompanyValueItem(_assemblyBuilderData.folderUniqueName, 0, _assemblyBuilderData.assemblyNameHCUI, _discountMultiplierCompanyValueForTradeServiceItem.CatalogNumber, _discountMultiplierCompanyValueForTradeServiceItem.CatalogNumber);
    }

    [Given(@"the estimator adds company value for net price for a Trade Service item specific to a Trimble Assembly")]
    public void GivenTheEstimatorAddsCompanyValueForNetPriceForATradeServiceItemSpecificToATrimbleAssembly()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_netPriceValueForTradeServiceItemForTrimbleAssembly, "netPrice", index, true, true);
    }

    [Given(@"the estimator edits discount multiplier in Summary")]
    public void GivenTheEstimatorEditsDiscountMultiplierInSummary()
    {
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
      _summaryHelper.UpdateDiscountMultiplier(_discountMultiplierCompanyValueForTradeServiceItem.DiscountMultiplier, 1, false);
    }

    [When(@"the estimator searches and takes off in canvas the Trade Service item with company discount multiplier")]
    public void WhenTheEstimatorSearchesAndTakesOffInCanvasTheTradeServiceItemWithCompanyDiscountMultiplier()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_discountMultiplierCompanyValueForTradeServiceItem.Source, _discountMultiplierCompanyValueForTradeServiceItem.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas();
      _auditTrailPage.ClickAuditTrailLink();
    }

    [When(@"the estimator searches and takes off in canvas the Trade Service item with company labor")]
    public void WhenTheEstimatorSearchesAndTakesOffInCanvasTheTradeServiceItemWithCompanyLabor()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_laborCompanyValueForTradeServiceItem.Source, _laborCompanyValueForTradeServiceItem.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas();
      _auditTrailPage.ClickAuditTrailLink();
    }

    [When(@"the estimator creates an estimate and takes off in canvas a Favorite item with company discount multiplier")]
    public void WhenTheEstimatorCreatesAnEstimateAndTakesOffInCanvasAFavoriteItemWithCompanyDiscountMultiplier()
    {
      _commonHelper.CommonStepsToTakeoffALengthOrCountBasedTradeServiceItemInGraphical(_discountMultiplierCompanyValueForTradeServiceItem, true, false);
      _commonHelper.CommonStepsToDrawInCanvasUsingCanvasToolCountIcon();
      _auditTrailPage.ClickAuditTrailLink();
    }

    [When(@"the estimator creates an estimate and takes off in canvas a Favorite item with NECA Labor")]
    public void WhenTheEstimatorCreatesAnEstimateAndTakesOffInCanvasAFavoriteItemWithNECALabor()
    {
      _commonHelper.CommonStepsToTakeoffALengthOrCountBasedTradeServiceItemInGraphical(_laborCompanyValueForTradeServiceItem, true, false, true);
      _commonHelper.CommonStepsToDrawInCanvasUsingCanvasToolCountIcon();
      _auditTrailPage.ClickAuditTrailLink();
    }

    [Given(@"the estimator creates an estimate and takes off in canvas a count Trade Service item")]
    [Given(@"the estimator creates an estimate and takes off in canvas a Trade Service item")]
    [Given(@"the estimator creates an estimate and takes off in canvas a Trade Service item with company discount multiplier")]
    public void GivenTheEstimatorCreatesAnEstimateAndTakesOffInCanvasATradeServiceItemWithCompanyDiscountMultiplier()
    {
      _commonHelper.CommonStepsToTakeoffATradeServiceItemInGraphical(_discountMultiplierCompanyValueForTradeServiceItem);
    }

    [When(@"the estimator creates an estimate and takes off in canvas the Trimble Assembly with company net price item")]
    public void WhenTheEstimatorCreatesAnEstimateAndTakesOffInCanvasTheTrimbleAssemblyWithCompanyNetPriceItem()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInGraphical(_trimbleAssembly.Source, _trimbleAssembly.SearchString);
      _auditTrailPage.ClickAuditTrailLink();
    }

    [When(@"the estimator creates an estimate and takes off in canvas the Assembly Library item with company discount multiplier")]
    public void WhenTheEstimatorCreatesAnEstimateAndTakesOffInCanvasTheAssemblyLibraryItemWithCompanyDiscountMultiplier()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInGraphicalWithDiscountMultipliers();
      _auditTrailPage.ClickAuditTrailLink();
    }

    [When(@"the estimator creates an estimate and take off in canvas the Assembly Library item with company labor")]
    public void WhenTheEstimatorCreatesAnEstimateAndTakeOffInCanvasTheAssemblyLibraryItemWithCompanyLabor()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInGraphicalWithDiscountMultipliers();
      _auditTrailPage.ClickAuditTrailLink();
    }

    [When(@"the estimator retakeoff the same Trade Service item in canvas")]
    public void WhenTheEstimatorRetakeoffTheSameTradeServiceItemInCanvas()
    {
      _commonHelper.CommonStepsToTakeoffATradeServiceItemInGraphical(_discountMultiplierCompanyValueForTradeServiceItem, true);
    }

    [When(@"the estimator retakeoff the same Trade Service item to NECA estimate in canvas")]
    public void WhenTheEstimatorRetakeoffTheSameTradeServiceItemToNECAEstimateInCanvas()
    {
      _commonHelper.CommonStepsToTakeoffATradeServiceItemInGraphical(_initialValuesForTradeServiceItem, true);
    }

    [Given(@"the estimator adds company value for discount multiplier for a length based Trade Service item")]
    public void GivenTheEstimatorAddsCompanyValueForDiscountMultiplierForALengthBasedTradeServiceItem()
    {
      _scenarioContext["InitialItemDetails"] = _initialValuesForLengthBasedTradeServiceItem;

      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_discountMultiplierCompanyValueForLengthBasedTradeServiceItem, "discountMultiplier", index, true, true);
    }

    [Given(@"the estimator adds company value for labor for a length based Trade Service")]
    public void GivenTheEstimatorAddsCompanyValueForLaborForALengthBasedTradeService()
    {
      _scenarioContext["InitialItemDetails"] = _initialValuesForLengthBasedTradeServiceItem;

      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_laborCompanyValueForLengthBasedTradeServiceItem, "labor", index, true, true);
    }

    [When(@"the estimator choose to replace the Trade service item with company value discount multiplier Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheTradeServiceItemWithCompanyValueDiscountMultiplierTradeServiceItem()
    {
      /*   _estimateHelper.NavigateToAllEstimates();
         _estimateHelper.OpenEstimate();
         _auditTrailPage.ClickAuditTrailLink(); */
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, _discountMultiplierCompanyValueForLengthBasedTradeServiceItem, false, true);
    }

    [When(@"the estimator choose to replace the Trade service item with company value labor Trade Service item")]
    public void WhenTheEstimatorChooseToReplaceTheTradeServiceItemWithCompanyValueLaborTradeServiceItem()
    {
      _searchReplaceHelper.SearchReplaceWithTradeServiceItemInAuditTrail(0, _laborCompanyValueForLengthBasedTradeServiceItem, false, true);
    }

    [When(@"the estimator updates the company discount multiplier with user discount multiplier in Summary")]
    public void WhenTheEstimatorUpdatesTheCompanyDiscountMultiplierWithUserDiscountMultiplierInSummary()
    {
      _summaryHelper.UpdateTheCompanyValueWithUserValueInSummary("discountMultiplier");
    }

    [Then(@"the Audit Trail Grid contains the Trade Service item with company discount multiplier")]
    public void ThenTheAuditTrailGridContainsTheTradeServiceItemWithCompanyDiscountMultiplier()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _discountMultiplierCompanyValueForTradeServiceItem, 0);
    }

    [Then(@"the Audit Trail Grid contains the Trade Service item with no company labor with Neca Labor")]
    public void ThenTheAuditTrailGridContainsTheTradeServiceItemWithNoCompanyLaborWithNecaLabor()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _laborCompanyValueForTradeServiceItemWithNecaLabor, 0);
    }

    [Then(@"the Audit Trail Grid contains the Assembly Library item with company discount multiplier")]
    public void ThenTheAuditTrailGridContainsTheAssemblyLibraryItemWithCompanyDiscountMultiplier()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _AssemblyCompanyDiscountMultiplier, 0);
    }

    [Then(@"the Audit Trail Grid contains the Favorites item with company discount multiplier")]
    public void ThenTheAuditTrailGridContainsTheFavoritesItemWithCompanyDiscountMultiplier()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _discountMultiplierCompanyValueForTradeServiceItem, 0);
    }

    [Then(@"the Audit Trail Grid contains the Trade Service item with Neca Labor")]
    public void ThenTheAuditTrailGridContainsTheTradeServiceItemWithNecaLabor()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _NECANormalLengthBasedTradeServiceItem, 0);
    }

    [Then(@"the Audit Trail Grid contains the Trimble Assembly with company net price item")]
    public void ThenTheAuditTrailGridContainsTheTrimbleAssemblyWithCompanyNetPriceItem()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _trimbleAssembly, 0);
    }

    [Then(@"the Audit Trail Grid contains the Favorites item with no company labor with Neca Labor")]
    public void ThenTheAuditTrailGridContainsTheFavoritesItemWithNoCompanyLaborWithNecaLabor()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _laborCompanyValueForTradeServiceItemWithNecaLabor, 0);
    }

    [Then(@"the Audit Trail Grid contains the Assembly Library item with company labor with Trimble Labor")]
    public void ThenTheAuditTrailGridContainsTheAssemblyLibraryItemWithCompanyLaborWithTrimbleLabor()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _AssemblyCompanyTrimbleLabor, 0);
    }

    [Then(@"the Summary and Audit Trail values are calculated using user discount multiplier values")]
    public void ThenTheSummaryAndAuditTrailValuesAreCalculatedUsingUserDiscountMultiplierValues()
    {
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInSummmary(_scenarioRegionIndustry, _editCompanyDiscountMultiplierToUserDiscountMultiplierForTradeServiceItem, true);
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInAuditTrail(_scenarioRegionIndustry, _editCompanyDiscountMultiplierToUserDiscountMultiplierForTradeServiceItem, true, false, scrollRequired:true);
    }

    [Then(@"the original discount multiplier values are used in Audit Trail and Summary")]
    public void ThenTheOriginalDiscountMultiplierValuesAreUsedInAuditTrailAndSummary()
    {
      _navigationMenuPage.ClickSummaryLink();
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInSummmary(_scenarioRegionIndustry, _discountMultiplierCompanyValueForTradeServiceItemInSummary, true);
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInAuditTrail(_scenarioRegionIndustry, _discountMultiplierCompanyValueForTradeServiceItemInAuditTrail, true, true, scrollRequired: true);
    }

    [Then(@"the original NECA labor values are used in Audit Trail and Summary")]
    public void ThenTheOriginalNECALaborValuesAreUsedInAuditTrailAndSummary()
    {
      _navigationMenuPage.ClickSummaryLink();
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInSummmary(_scenarioRegionIndustry, _laborCompanyValueForTradeServiceItemInSummaryForNECAEstimate, true);
      _assertHelper.VerifyCompanyValuesAreUpdatedWithUserValuesInAuditTrail(_scenarioRegionIndustry, _laborCompanyValueForTradeServiceItemInAuditTrailForNECAEstimate, true, true, scrollRequired: true);
    }

    [Then(@"the edited discount multiplier value is used in Audit Trail for the retakeoff item")]
    [Then(@"the edited NECA labor values are used in Audit Trail for the retakeoff item")]
    public void ThenTheEditedDiscountMultiplierValueIsUsedInAuditTrailAndSummary()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 0 }, new List<int> { 1 });
    }

    [Then(@"the count based Trade service item should be replaced with the company value net price length based Trade service item in the Audit Trail")]
    public void ThenTheCountBasedTradeServiceItemShouldBeReplacedWithTheCompanyValueNetPriceLengthBasedTradeServiceItemInTheAuditTrail()
    {
      _searchReplaceHelper.VerifyAfterReplaceInTheAuditGrid(_scenarioRegionIndustry, searchReplaceSingleInstanceItemsList[33], 0);
    }
  }
}
