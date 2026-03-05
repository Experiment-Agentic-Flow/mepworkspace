using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Helpers.Takeoff.Library.TradeService;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class SummarySteps
  {
    private readonly SummaryHelper _summaryHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private SummaryPage _summaryPage;
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private CommonHelper _commonHelper;
    private WaitHelper _waitHelper;
    private Spinners _spinner;

    private List<EstimateLineItemData> summaryDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"));
    private List<EstimateLineItemData> summaryStageDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridStageData.json"));
    private List<SendQuoteData> SendQuoteDataList = JsonConvert.DeserializeObject<List<SendQuoteData>>(File.ReadAllText(@"TestData/Summary/SendQuote.json"));
    private EstimateLineItemData EditNetPrice = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[21];
    private EstimateLineItemData EditDiscountMultiplier = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[22];
    private EstimateLineItemData EditLabor = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[23];
    private List<ToastMessage> toastMessages = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private List<EstimateLineItemData> customItemDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private List<EstimateLineItemData> tradeserviceItemDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private string quantity = "  10  ";
    private int index = 1;
    private TradeServiceHelper _tradeServiceHelper;
    private List<EstimateLineItemData> typicalsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Typicals.json"));

    public SummarySteps(AssertHelper assertHelper, AuditTrailPage auditTrailPage, CommonHelper commonHelper,
      NavigationMenuPage navigationMenuPage, ProjectHelper projectHelper, SummaryHelper summaryHelper,
      SummaryPage summaryPage, WaitHelper waitHelper,
      TradeServiceHelper tradeServiceHelper, Spinners spinner)
    {
      _navigationMenuPage = navigationMenuPage;
      _summaryHelper = summaryHelper;
      _projectHelper = projectHelper;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _waitHelper = waitHelper;
      _spinner = spinner;
      _tradeServiceHelper = tradeServiceHelper;
    }

    [Given(@"the estimator apply the notification of empty labor item")]
    [When(@"the estimator apply the notification of empty labor item")]
    public void GivenTheEstimatorApplyTheNotificationOfEmptyLaborItem()
    {
      _summaryHelper.ApplyEmptyLaborNotification();
    }

    [Then(@"the correct number of filtered items is displayed in Summary grid")]
    public void ThenTheCorrectNumberOfFilteredItemsIsDisplayedInSummaryGrid()
    {
      Assert.Equal(1, _summaryPage.ReturnNoOfRowsInSummaryGrid());
    }

    [Then(@"the correct number of items is displayed in Summary grid")]
    public void ThenTheCorrectNumberOfItemsIsDisplayedInSummaryGrid()
    {
      Assert.Equal(4, _summaryPage.ReturnNoOfRowsInSummaryGrid());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the count based Custom item is displayed in Summary grid")]
    public void ThenTheCountBasedCustomItemIsDisplayedInSummaryGrid()
    {
      var _countBasedCustomItem = new List<EstimateLineItemData>() { summaryDataList[0] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Custom Item", _countBasedCustomItem);
    }

    [Then(@"the count based Favorites item is displayed in Summary grid")]
    public void ThenTheCountBasedFavoritesItemIsDisplayedInSummaryGrid()
    {
      var _countBasedFavoritesItem = new List<EstimateLineItemData>() { summaryDataList[6] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Favorites Item", _countBasedFavoritesItem);
    }

    [Then(@"the count based Item Library item is displayed in Summary grid")]
    public void ThenTheCountBasedItemLibraryItemIsDisplayedInSummaryGrid()
    {
      var _countBasedItemLibraryItem = new List<EstimateLineItemData>() { summaryDataList[4] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Item Library Item", _countBasedItemLibraryItem);
    }

    [Then(@"the count based Trade Service item is displayed in Summary grid")]
    public void ThenTheCountBasedTradeServiceItemIsDisplayedInSummaryGrid()
    {
      var _countBasedTradeServiceItem = new List<EstimateLineItemData>() { summaryDataList[2] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Trade Service Item", _countBasedTradeServiceItem);
    }

    [Then(@"the count only Assembly item is displayed in Summary grid")]
    public void ThenTheCountOnlyAssemblyItemIsDisplayedInSummaryGrid()
    {
      var _countOnlyAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[8], summaryDataList[9], summaryDataList[10] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count only Assembly Item", _countOnlyAssemblyItem);
    }

    [Then(@"the Quote details are displayed in the Summary grid")]
    public void ThenTheQuoteDetailsAreDisplayedInTheSummaryGrid()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessages[2].Message);
      var _countOnlyAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[30], summaryDataList[31], summaryDataList[32] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count only Assembly Item", _countOnlyAssemblyItem);
    }

    [Then(@"the summary grid is displayed with no grouping header")]
    public void ThenTheSummaryGridIsDisplayedWithNoGroupingHeader()
    {
      Assert.True(_summaryPage.IsDrawingFilterInvisible());
      Assert.Equal(3, _summaryPage.ReturnNoOfRowsInSummaryGrid());
      var _countOnlyAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[27], summaryDataList[28], summaryDataList[29] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count only Assembly Item", _countOnlyAssemblyItem);
    }

    [Then(@"the length and count Assembly item is displayed in Summary grid")]
    public void ThenTheLengthAndCountAssemblyItemIsDisplayedInSummaryGrid()
    {
      var _lengthAndCountAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[14], summaryDataList[15], summaryDataList[16], summaryDataList[17], summaryDataList[18] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length and count Assembly Item", _lengthAndCountAssemblyItem);
    }

    [Then(@"the length based Custom item is displayed in Summary grid")]
    public void ThenTheLengthBasedCustomItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedCustomItem = new List<EstimateLineItemData>() { summaryDataList[1] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Custom Item", _lengthBasedCustomItem);
    }

    [Then(@"the length based Custom item with empty labor is displayed in Summary grid")]
    public void ThenTheLengthBasedCustomItemWithEmptyLaborIsDisplayedInSummaryGrid()
    {
      var _lengthBasedCustomItemWithEmptyLabor = new List<EstimateLineItemData>() { summaryDataList[20] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Custom Item", _lengthBasedCustomItemWithEmptyLabor);
    }

    [Then(@"the length based Custom item with empty price is displayed in Summary grid")]
    public void ThenTheLengthBasedCustomItemWithEmptyPriceIsDisplayedInSummaryGrid()
    {
      var _lengthBasedCustomItemWithEmptyPrice = new List<EstimateLineItemData>() { summaryDataList[19] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Custom Item", _lengthBasedCustomItemWithEmptyPrice);
    }

    [Then(@"the length based Favorites item is displayed in Summary grid")]
    public void ThenTheLengthBasedFavoritesItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedFavoritesItem = new List<EstimateLineItemData>() { summaryDataList[7] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Favorites Item", _lengthBasedFavoritesItem);
    }

    [Then(@"the length based Item Library item is displayed in Summary grid")]
    public void ThenTheLengthBasedItemLibraryItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedItemLibraryItem = new List<EstimateLineItemData>() { summaryDataList[5] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Item Library Item", _lengthBasedItemLibraryItem);
    }

    [Then(@"the length based Trade Service item is displayed in Summary grid")]
    public void ThenTheLengthBasedTradeServiceItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedTradeServiceItem = new List<EstimateLineItemData>() { summaryDataList[3] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Trade Service Item", _lengthBasedTradeServiceItem);
    }

    [Then(@"the length only Assembly item is displayed in Summary grid")]
    public void ThenTheLengthOnlyAssemblyItemIsDisplayedInSummaryGrid()
    {
      var _lengthOnlyAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[11], summaryDataList[12], summaryDataList[13] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length only Assembly Item", _lengthOnlyAssemblyItem);
    }

    [When(@"the estimator clears out the applied filter by clicking Clear")]
    public void WhenTheEstimatorClearsOutTheAppliedFilterByClickingClear()
    {
      _summaryHelper.ClearEmptyPriceOrLaborNotificationByClickingClear();
    }

    [When(@"the estimator clears out the applied filter for empty price by clicking Show All Rows")]
    public void WhenTheEstimatorClearsOutTheAppliedFilterForEmptyPriceByClickingShowAllRows()
    {
      _summaryHelper.ClearEmptyPriceByClickingShowAllRows();
    }

    [When(@"the estimator clears out the applied filter for empty labor by clicking Show All Rows")]
    public void WhenTheEstimatorClearsOutTheAppliedFilterForEmptyLaborByClickingShowAllRows()
    {
      _summaryHelper.ClearEmptyLaborByClickingShowAllRows();
    }

    [Given(@"the estimator navigates to Summary")]
    [When(@"the estimator navigates to Summary")]
    public void WhenTheEstimatorNavigatesToSummary()
    {
      _navigationMenuPage.ClickSummaryLink();
    }

    [When(@"the estimator navigates to Summary and Send Quotes")]
    public void WhenTheEstimatorNavigatesToSummaryAndSendQuotes()
    {
      WhenTheEstimatorNavigatesToSummary();
      _summaryPage.ClickSelectAllCheckBox();
      _summaryPage.ClickSendForQuoteButton();
      _summaryPage.EnterQuoteName(SendQuoteDataList[0].QuoteName);
      _summaryPage.EnterContactName(SendQuoteDataList[0].EmailAddress);
      _waitHelper.PowerNap("xlarge");
      _summaryPage.IsCancelSendQuoteButtonvisible();
      _summaryPage.IsCancelSendQuoteButtonEnabled();
      _summaryPage.IsSendQuoteButtonVisible();
      _summaryPage.IsSendQuoteButtonEnabled();
      _summaryPage.SubmitSendQuote();
    }

    [When(@"the estimator choose to get the item priced by a supplier")]
    public void WhenTheEstimatorChooseToGetTheItemPricedByASupplier()
    {
      WhenTheEstimatorNavigatesToSummary();
      _summaryPage.ClickRowCheckBox();
      _summaryPage.ClickGetSupplierPricesButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    [Then(@"the summary grid will be updated with the values provided by the supplier")]
    public void ThenTheSummaryGridWillBeUpdatedWithTheValuesProvidedByTheSupplierPricing()
    {
      _summaryHelper.VerifySummaryAfterSupplierPriced(summaryDataList[56], summaryStageDataList[0], toastMessages[13], summaryDataList[56], false, true);
    }

    [Then(@"the summary grid will be updated with the values provided by the UK supplier")]
    public void ThenTheSummaryGridWillBeUpdatedWithTheValuesProvidedByTheUKSupplierPricing()
    {
      _summaryHelper.VerifySummaryAfterSupplierPriced(summaryDataList[62], summaryStageDataList[2], toastMessages[13], summaryDataList[62], false, true);
    }

    [Then(@"the summary grid will be updated with the alternate item and prices")]
    public void ThenTheSummaryGridWillBeUpdatedWithTheAlternateItemAndPrices()
    {
      _summaryHelper.VerifySummaryAfterSupplierPriced(summaryDataList[57], summaryStageDataList[1], toastMessages[13], summaryDataList[57], true, true);
    }

    [Given(@"the estimator apply the notification of empty price item")]
    [When(@"the estimator apply the notification of empty price item")]
    public void WhenTheEstimatorApplyTheNotificationOfEmptyPriceItem()
    {
      _summaryHelper.ApplyEmptyPriceNotification();
    }

    [Given(@"the estimator navigate to summary page after takeoff a count based Trade Service item in Fullscreen Takeoff")]
    public void GivenTheEstimatorNavigatetoSummaryPageAfterTakeoffACountBasedTradeServiceItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen(tradeserviceItemDataList[1].Source, tradeserviceItemDataList[1].CatalogNumber, tradeserviceItemDataList[1]);
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
    }

    [Given(@"the estimator navigate to summary page after takeoff multiple Trade Service item in Fullscreen Takeoff")]
    public void GivenTheEstimatorNavigatetoSummaryPageAfterTakeoffAMultipleTradeServiceItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen(tradeserviceItemDataList[1].Source, tradeserviceItemDataList[1].CatalogNumber, tradeserviceItemDataList[1]);
      _tradeServiceHelper.SearchForContent(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      _commonHelper.Takeoff(_lengthBasedTradeService, quantity, true);
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
    }

    [Given(@"the estimator navigate to summary page after takeoff two Trade Service item in Fullscreen Takeoff")]
    public void GivenTheEstimatorNavigateToSummaryPageAfterTakeoffTwoTradeServiceItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen(tradeserviceItemDataList[1].Source, tradeserviceItemDataList[1].CatalogNumber, tradeserviceItemDataList[1]);
      _tradeServiceHelper.SearchForContent(tradeserviceItemDataList[41].Source, tradeserviceItemDataList[41].CatalogNumber);
      _commonHelper.Takeoff(tradeserviceItemDataList[41], quantity, true);
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
    }

    [Given(@"the estimator navigate to summary page after takeoff a count based Trade Service item in Graphical Takeoff")]
    public void GivenTheEstimatorNavigatetoSummaryPageAfterTakeoffACountBasedTradeServiceItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInGraphical();
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
    }

    [Given(@"the estimator navigate to summary page after takeoff multiple Trade Service item in Graphical Takeoff")]
    public void GivenTheEstimatorNavigatetoSummaryPageAfterTakeoffMultipleTradeServiceItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffMultipleTradeserviceitemsInGraphical();
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
    }

    [Given(@"the estimator navigate to summary page after takeoff two Trade Service item in Graphical Takeoff")]
    public void GivenTheEstimatorNavigateToSummaryPageAfterTakeoffTwoTradeServiceItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffTwoTradeserviceitemsInGraphical();
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
    }

    [Given(@"the estimator navigate to summary page after takeoff a count based Assembly item in Fullscreen Takeoff")]
    public void GivenTheEstimatorNavigateToSummaryPageAfterTakeoffACountBasedAssemblyItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInFullscreen();
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
    }

    [When(@"the estimator edits net price for the content search item")]
    public void WhenTheEstimatorEditsNetPriceForTheContentSearchItem()
    {
      _summaryHelper.UpdateNetPrice(EditNetPrice.UpdatedNetPrice, index, true);
    }

    [When(@"the estimator edits discount multiplier for the content search item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheContentSearchItem()
    {
      _summaryHelper.UpdateDiscountMultiplier(EditNetPrice.UpdatedDiscountMultiplier, index, true);
    }

    [When(@"the estimator edits labor for the content search item")]
    public void WhenTheEstimatorEditsLaborForTheContentSearchItem()
    {
      _summaryHelper.UpdateLabor(EditNetPrice.UpdatedLaborHrs, index, true);
    }

    [Then(@"the correct Summary grid data and footer Price shown after editing net price for a count based trade service item")]
    public void ThenTheSummaryItemDetailsAfterEditingNetPriceForACountBasedTradeServiceItem()
    {
      _assertHelper.AssertHelper_SummaryGrid(EditNetPrice, 0, true);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(EditNetPrice.TotalLabor, EditNetPrice.TotalPriceInFooter, false);
    }

    [Then(@"the correct Summary grid data and footer Price shown after editing discount multiplier for a count based trade service item")]
    public void ThenTheSummaryItemDetailsAfterEditingDiscountMultiplierForACountBasedTradeServiceItem()
    {
      _assertHelper.AssertHelper_SummaryGrid(EditDiscountMultiplier, 0, true);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(EditDiscountMultiplier.TotalLabor, EditDiscountMultiplier.TotalPriceInFooter, false);
    }

    [Then(@"the correct Summary grid data and footer labor shown after editing labor for a count based trade service item")]
    public void ThenTheSummaryItemDetailsAfterEditingLaborForACountBasedTradeServiceItem()
    {
      _assertHelper.AssertHelper_SummaryGrid(EditLabor, 0, true);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(EditLabor.TotalLabor, EditLabor.TotalPriceInFooter, false);
    }

    [Then(@"the correct text is displayed for price")]
    public void ThenTheCorrectTextIsDisplayedForPrice()
    {
      Assert.Equal("Items filtered on 'Missing Price' Clear", _summaryPage.ReturnTextForSummaryNotificationText());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the correct text is displayed for labor")]
    public void ThenTheCorrectTextIsDisplayedForLabor()
    {
      Assert.Equal("Items filtered on 'Missing Labor' Clear", _summaryPage.ReturnTextForSummaryNotificationText());
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator navigate to summary page after takeoff custom items in Fullscreen Estimate")]
    public void GivenTheEstimatorNavigateToSummaryPageAfterTakeoffCustomItemsInFullscreenEstimate()
    {
      _commonHelper.CommonStepsToTakeoffAMultipleCustomItemsInFullscreen();
      _navigationMenuPage.ClickSummaryLink();
    }

    [Given(@"the estimator navigate to summary page after takeoff custom items in Graphical Estimate")]
    public void GivenTheEstimatorNavigateToSummaryPageAfterTakeoffCustomItemsInGraphicalEstimate()
    {
      _commonHelper.CommonStepsToTakeoffAMultipleCustomItemsInGraphical();
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
    }

    [Then(@"the summary grid is displayed with no WBS grouping header")]
    public void ThenTheSummaryGridIsDisplayedWithNoWBSGroupingHeader()
    {
      Assert.True(_summaryPage.IsWBSFilterInvisible());
      Assert.Equal(3, _summaryPage.ReturnNoOfRowsInSummaryGrid());
      var _customItemsInSummaryGrid = new List<EstimateLineItemData>() { customItemDataList[10], customItemDataList[9], customItemDataList[1] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Custom Item", _customItemsInSummaryGrid);
    }

    [Then(@"the summary grid is displayed with no Supplier grouping header")]
    public void ThenTheSummaryGridIsDisplayedWithNoSupplierGroupingHeader()
    {
      Assert.True(_summaryPage.IsSupplierFilterInvisible());
      Assert.Equal(2, _summaryPage.ReturnNoOfRowsInSummaryGrid());
      var _tradeserviceItemsInSummaryGrid = new List<EstimateLineItemData>() { tradeserviceItemDataList[1], tradeserviceItemDataList[9] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("Trade service items", _tradeserviceItemsInSummaryGrid);
    }

    [Then(@"the summary grid is displayed with no Manufacturer grouping header")]
    public void ThenTheSummaryGridIsDisplayedWithNoManufacturerGroupingHeader()
    {
      {
        Assert.True(_summaryPage.IsDrawingFilterInvisible());
        Assert.Equal(3, _summaryPage.ReturnNoOfRowsInSummaryGrid());
        var _countOnlyAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[27], summaryDataList[28], summaryDataList[29] };
        _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count only Assembly Item", _countOnlyAssemblyItem);
      }
    }

    [Then(@"the summary grid is displayed with no Material grouping header for Fullscreen")]
    public void ThenTheSummaryGridIsDisplayedWithNoMaterialGroupingHeaderForFullscreen()
    {
      Assert.True(_summaryPage.IsDrawingFilterInvisible());
      Assert.Equal(2, _summaryPage.ReturnNoOfRowsInSummaryGrid());

      var _materialGroupedTradeServiceItems = new List<EstimateLineItemData>() { tradeserviceItemDataList[41], tradeserviceItemDataList[1] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count only Assembly Item", _materialGroupedTradeServiceItems);
    }

    [Then(@"the summary grid is displayed with Supplier for Assembly")]
    public void ThenTheSummaryGridIsDisplayedWithSupplierForAssembly()
    {
      var _supplierBasedGroupedItemsForAssembly = new List<EstimateLineItemData>() { summaryDataList[41], summaryDataList[42], summaryDataList[43] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithSupplierGrouping(_supplierBasedGroupedItemsForAssembly);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[41].TotalLaborInFooter, summaryDataList[41].TotalPriceInFooter, false);
    }

    [Given(@"enters supplier name")]
    public void GivenEntersSupplierName()
    {
      var _tradeserviceItemsInSummaryGrid = new List<EstimateLineItemData>() { tradeserviceItemDataList[1], tradeserviceItemDataList[9] };
      _summaryHelper.EntersSupplierName(_tradeserviceItemsInSummaryGrid);
    }

    [Then(@"the summary grid is displayed with no Item Type grouping header")]
    public void ThenTheSummaryGridIsDisplayedWithNoItemTypeGroupingHeader()
    {
      Assert.True(_summaryPage.IsItemTypeFilterInvisible());
      Assert.Equal(3, _summaryPage.ReturnNoOfRowsInSummaryGrid());
      var _countOnlyAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[27], summaryDataList[28], summaryDataList[29] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count only Assembly Item", _countOnlyAssemblyItem);
    }

    [Then(@"items added to typicals exist in Summary grid")]
    public void ThenItemsAddedToTypicalsExistInSummaryGrid()
    {
      var _libraryItems = new List<EstimateLineItemData>() { typicalsDataList[20], typicalsDataList[21] };
      _summaryHelper.VerifyMultipleTypicalItemsInTheSummaryGrid(_libraryItems);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"items added to typicals does not exist in Summary grid")]
    public void ThenItemsAddedToTypicalsDoesNotExistInSummaryGrid()
    {
      Assert.Equal(0, _summaryPage.ReturnNoOfRowsInSummaryGrid());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"assembly items added to typicals exist in Summary grid")]
    public void ThenAssemblyItemsAddedToTypicalsExistInSummaryGrid()
    {
      WhenTheEstimatorNavigatesToSummary();
      var _assemblyItems = new List<EstimateLineItemData>() { typicalsDataList[9], typicalsDataList[10], typicalsDataList[11], typicalsDataList[12], typicalsDataList[13], typicalsDataList[14], typicalsDataList[15], typicalsDataList[16], typicalsDataList[17], typicalsDataList[18], typicalsDataList[19] };
      _summaryHelper.VerifyMultipleTypicalItemsInTheSummaryGrid(_assemblyItems);
    }

    [When("the estimator navigates to summary page and changes values of typical line items")]
    public void WhenTheEstimatorNavigatesToSummaryPageAndChangesValuesOfTypicalLineItems()
    {
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
      _summaryHelper.UpdateNetPrice(EditNetPrice.UpdatedNetPrice, index, false);
      _summaryHelper.UpdateDiscountMultiplierBasedOnIndex(EditNetPrice.UpdatedDiscountMultiplier, index, false, 1);
      _summaryHelper.UpdateLabor(EditNetPrice.UpdatedLaborHrs, index, false);
    }

    [Then("the typicals estimate item values should be updated in Summary grid")]
    public void ThenTheTypicalsEstimateItemValuesShouldBeUpdatedInSummaryGrid()
    {
      WhenTheEstimatorNavigatesToSummary();
      var _estimateItems = new List<EstimateLineItemData>() { typicalsDataList[29], typicalsDataList[30] };
      _summaryHelper.VerifyMultipleTypicalItemsInTheSummaryGrid(_estimateItems);
      _projectHelper.DeleteAllProjects();
    }
  }
}
