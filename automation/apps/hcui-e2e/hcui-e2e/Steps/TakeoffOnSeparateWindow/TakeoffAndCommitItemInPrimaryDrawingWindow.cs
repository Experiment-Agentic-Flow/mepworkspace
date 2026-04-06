using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.DrawingHelper;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeoffOnSeparateWindow
{
  [Binding]
  public class TakeoffAndCommitItemInPrimaryDrawingWindow
  {
    private AssertHelper _assertHelper;
    private AssembliesHelper _assembliesHelper;
    private AuditTrailPage _auditTrailPage;
    private CommonHelper _commonHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private DrawingHelper _hcuiDrawingHelper;
    private EstimateItemsHelper _estimateItemsHelper;
    private FavoritesHelper _favoritesHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private ItemLibraryHelper _itemLibraryHelper;
    private Spinners _spinner;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

    private DefaultDrawingScales scale = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[2];
    private EstimateLineItemData _createCountBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[12];
    private EstimateLineItemData _createLengthBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[11];
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/CustomItem.json"))[0];
    private EstimateLineItemData _countBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[1];
    private EstimateLineItemData _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[0];
    private EstimateLineItemData _countBasedAssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _countBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[34];
    private EstimateLineItemData _countItemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[14];
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[4];
    private EstimateLineItemData _lengthBasedTradeServiceContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[5];
    private EstimateLineItemData _lengthBasedAssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[14];
    private EstimateLineItemData _lengthAndCountBasedAssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[35];
    private EstimateLineItemData _lengthItemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[15];
    private EstimateLineItemData _updatedLengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[12];
    private PointCoords[] drawingPointCoords = { new(207, 200), new(407, 400) };
    private RectangleCoords xyRecCoords = new(185, 157, 433, 437);

    public TakeoffAndCommitItemInPrimaryDrawingWindow(AssertHelper assertHelper, AssembliesHelper assembliesHelper, AuditTrailPage auditTrailPage,
      CommonHelper commonHelper, DrawingHelper hcuiDrawingHelper, GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper, EstimateItemsHelper estimateItemsHelper, FavoritesHelper favoritesHelper, GraphicalTakeOffHelper graphicalTakeOffHelper,
      GraphicalTakeOffPage graphicalTakeOffPage, CanvasAnnotationHelper canvasAnnotationHelper, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage, ItemLibraryHelper itemLibraryHelper, ScenarioContext scenarioContext, Spinners spinner)
    {
      _assertHelper = assertHelper;
      _assembliesHelper = assembliesHelper;
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _hcuiDrawingHelper = hcuiDrawingHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _estimateItemsHelper = estimateItemsHelper;
      _favoritesHelper = favoritesHelper;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _itemLibraryHelper = itemLibraryHelper;
      _spinner = spinner;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator changes the drawing scale in the Primary Drawing Window")]
    public void WhenTheEstimatorChangesTheDrawingScaleInThePrimaryDrawingWindow()
    {
      _hcuiDrawingHelper.ClickCanvasScaleDropdownSelectScale(0, scale.oneFourthToOne);
    }

    [Given(@"the estimator takeoff and commit a count based Trade Service from takeoff panel in Primary Application Window")]
    [When(@"the estimator takeoff and commit a count based Trade Service from context menu in Primary Drawing Window")]
    public void WhenTheEstimatorTakeoffAndCommitACountBasedTradeServiceFromContextMenuInPrimaryDrawingWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas(true);
    }

    [Given(@"the estimator takeoff and commit a three point count based Trade Service from takeoff panel in Primary Application Window")]
    public void GivenTheEstimatorTakeoffAndCommitAThreePointCountBasedTradeServiceFromTakeoffPanelInPrimaryApplicationWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas(true, 3);
    }

    [Given(@"the estimator takeoff and commit a length based Trade Service from takeoff panel in Primary Application Window")]
    public void GivenTheEstimatorTakeoffAndCommitALengthBasedTradeServiceFromTakeoffPanelInPrimaryApplicationWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToCommitLengthTradeServiceItemFromTakeoffPanelInCanvas(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber, true, false);
    }

    [When(@"the estimator takeoff and commit a length based Trade Service from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffAndCommitALengthBasedTradeServiceFromTakeoffPanelInPrimaryApplicationWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToCommitLengthTradeServiceItemFromTakeoffPanelInCanvas(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber, true, false);
    }

    [Given(@"the estimator takeoff and commit a two segment length based Trade Service from takeoff panel in Primary Application Window")]
    public void GivenTheEstimatorTakeoffAndCommitATwoSegmentLengthBasedTradeServiceFromTakeoffPanelInPrimaryApplicationWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToCommitLengthTradeServiceItemFromTakeoffPanelInCanvas(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber, true, false, 2);
    }

    [When(@"the estimator takeoff a Count only Assembly item from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffACountOnlyAssemblyItemFromTakeoffPanelInPrimaryApplicationWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToCommitCountOnlyAssemblyItemFromTakeoffPanelInCanvas(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString, true, false);
    }

    [When(@"the estimator takeoff a Length only Assembly item from context menu in Primary Application Window")]
    public void WhenTheEstimatorTakeoffALengthOnlyAssemblyItemFromContextMenuInPrimaryApplicationWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssemblyContent.Source, _lengthBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas(true);
    }

    [When(@"the estimator takeoff a Length and Count Assembly item from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffALengthAndCountAssemblyItemFromTakeoffPanelInPrimaryApplicationWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToCommitLengthAndCountAssemblyItemFromTakeoffPanelInCanvas(_lengthAndCountBasedAssemblyContent.Source, _lengthAndCountBasedAssemblyContent.SearchString, true, false);
    }

    [When(@"the estimator takeoff and commit a Count based Trade Service item from Favorites context menu in Primary Drawing Window")]
    public void WhenTheEstimatorTakeoffAndCommitACountBasedTradeServiceItemFromFavoritesContextMenuInPrimaryDrawingWindow()
    {
      _commonHelper.CommonStepsToOnlyCreateAFavoriteItemAndAddDrawingInAnEstimate(_countBasedTradeServiceFavoriteItem);
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _favoritesHelper.SearchForFavoritesInGraphical();
      _commonHelper.TakeOffMyContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas(true);
    }

    [When(@"the estimator takeoff and commit a Length based Trade Service item from Favorites takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffAndCommitALengthBasedTradeServiceItemFromFavoritesTakeoffPanelInPrimaryApplicationWindow()
    {
      _commonHelper.CommonStepsToOnlyCreateAFavoriteItemAndAddDrawingInAnEstimate(_lengthBasedTradeServiceFavoriteItem);
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToCommitLengthBasedTradeServiceItemFromFavoritesTakeoffPanelInCanvas(_lengthBasedTradeServiceFavoriteItem.Source, _lengthBasedTradeServiceFavoriteItem.SearchString, true, false);
    }

    [When(@"the estimator takeoff a count based estimate item from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffACountBasedEstimateItemFromTakeoffPanelInPrimaryApplicationWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateEstimateItemUsingCoordinatesInTheCanvas(_createCountBasedCustomItem, drawingPointCoords, true, true);
    }

    //Commented to due bug HON-26368

    //[When(@"the estimator takeoff a length based estimate item from context menu in Primary Drawing Window")]
    //public void WhenTheEstimatorTakeoffALengthBasedEstimateItemFromContextMenuInPrimaryDrawingWindow()
    //{
    //  _canvasSetupHelper.LaunchCanvasSetActualSize();
    //  _graphicalTakeOffHelper.SeparateWindows();
    //  _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
    //  _auditTrailPage.ClickCustomItemsLink();
    //  _estimateItemsHelper.CreateEstimateItemUsingCoordinatesInTheCanvas(_createLengthBasedCustomItem, xyCoords, true, false);
    //  _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
    //  _commonHelper.CommonStepsToDrawInCanvasAndContextMenuCommit();
    //}

    [When(@"the estimator takeoff and commit a Count based item library from context menu in Primary Drawing Window")]
    public void WhenTheEstimatorTakeoffAndCommitACountBasedItemLibraryFromContextMenuInPrimaryDrawingWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _itemLibraryHelper.SearchForItemLibraryInGraphical(_countItemlibraryData.Source);
      _commonHelper.TakeOffItemLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas(true);
    }

    [When(@"the estimator takeoff and commit a Length based item library from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffAndCommitALengthBasedItemLibraryFromTakeoffPanelInPrimaryApplicationWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _itemLibraryHelper.SearchForItemLibraryInGraphical(_countItemlibraryData.Source);
      _commonHelper.TakeOffItemLibraryContentInGraphicalTakeOff();
      _commonHelper.CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon(true, false);
    }

    [Given(@"the estimator takeoff and commit a length based Trade Service from context menu in Primary Drawing Window")]
    public void GivenTheEstimatorTakeoffAndCommitALengthBasedTradeServiceFromContextMenuInPrimaryDrawingWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas(true);
    }

    [When(@"the estimator clicks on the tab with the Primary Application Window and combine windows")]
    public void WhenTheEstimatorClicksOnTheTabWithThePrimaryApplicationWindowAndCombineWindows()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
    }

    [Then(@"the Audit Trail grid contains the Trade Service count item in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheTradeServiceCountItemInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _countBasedTradeService, 0, false);
    }

    [Then(@"the Audit Trail grid contains the Trade Service length item in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheTradeServiceLengthItemInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _lengthBasedTradeService, 0, false);
    }

    [Then(@"the Audit Trail grid contains the Trimble Assembly count only item in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheTrimbleAssemblyCountOnlyItemInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _countBasedAssembly, 0, false);
    }

    [Then(@"the Audit Trail grid contains the Trimble Assembly length only item in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheTrimbleAssemblyLengthOnlyItemInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _lengthBasedAssembly, 0, false);
    }

    [Then(@"the Audit Trail grid contains the Trimble Assembly length and count item in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheTrimbleAssemblyLengthAndCountItemInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _lengthAndCountBasedAssembly, 0, false);
    }

    [Then(@"the Audit Trail grid contains the Favorite count item in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheFavoriteCountItemInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _countBasedTradeServiceFavoriteItem, 0, false);
    }

    [Then(@"the Audit Trail grid contains the Favorite length item in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheFavoriteLengthItemInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _lengthBasedTradeServiceFavoriteItem, 0, false);
    }

    [Then(@"the Audit Trail grid contains the count estimate item in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheCountEstimateItemInPrimaryApplicationWindow()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _createCountBasedCustomItem, 0, false);
    }

    //[Then(@"the Audit Trail grid contains the length estimate item in Primary Application Window")]
    //public void ThenTheAuditTrailGridContainsTheLengthEstimateItemInPrimaryApplicationWindow()
    //{
    //  _spinner.WaitForWhiteBlueSpinnerToBeVisible();
    //  _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    //  _auditTrailPage.WaitForItemDescriptionToBeVisible();
    //  _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedCustomItem, 0);
    //}

    [Then(@"the Audit Trail grid contains the count item library in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheCountItemLibraryInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _countItemlibraryData, 0, false);
    }

    [Then(@"the Audit Trail grid contains the length item library in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheLengthItemLibraryInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _lengthItemlibraryData, 0, false);
    }

    [Then(@"the Audit Trail grid contains the updated length based Trade Service item in Primary Application Window")]
    public void ThenTheAuditTrailGridContainsTheUpdatedLengthItemInPrimaryApplicationWindow()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _updatedLengthBasedTradeService, 0, false);
    }

    [Then(@"the annotation is also present in Primary Drawing Window")]
    public void ThenTheAnnotationIsAlsoPresentInPrimaryDrawingWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      Assert.True(_graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen());
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
    }

    [Then(@"the annotation is updated in the Primary Drawing Window")]
    public void ThenTheAnnotationIsUpdatedInThePrimaryDrawingWindow()
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      Assert.Equal(_updatedLengthBasedTradeService.Length + " ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
    }

    [Given("the estimator takeoff and commit a length based item with bends in Primary Drawing Window")]
    public void GivenTheEstimatorTakeoffAndCommitALengthBasedItemWithBendsInPrimaryDrawingWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemWithBendsInSplitWindow(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
    }


    [Given("the estimator takeoff and commit a count based item in Primary Drawing Window")]
    public void GivenTheEstimatorTakeoffAndCommitACountBasedItemInPrimaryDrawingWindow()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInSplitWindow(_countBasedTradeService.Source, _countBasedTradeService.CatalogNumber);
    }
    private void LaunchCanvasSetActualSizeWithRetry()
    {
      for (int attempt = 0; attempt < 2; attempt++)
      {
        try
        {
          _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
          return;
        }
        catch (WebDriverTimeoutException) when (attempt == 0)
        {
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
        }
        catch (ElementClickInterceptedException) when (attempt == 0)
        {
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
        }
      }

      try
      {
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      }
      catch (System.Exception)
      {
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      }
    }

  }
}




