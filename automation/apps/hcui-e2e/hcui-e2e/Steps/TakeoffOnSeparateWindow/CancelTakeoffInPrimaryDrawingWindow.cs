using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.project.Helper;
using MEP.automation.quantityTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeoffOnSeparateWindow
{
  [Binding]
  public class CancelTakeoffInPrimaryDrawingWindow
  {
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private AssembliesHelper _assembliesHelper;
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CommonHelper _commonHelper;
    private CustomItemPage _customItemPage;
    private EstimateItemsHelper _estimateItemsHelper;
    private FavoritesHelper _favoritesHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;

    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));

    private EstimateLineItemData _countItemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[14];
    private EstimateLineItemData _createCountBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[12];
    private PointCoords[] drawingPointCoords = { new(207, 200), new(407, 400) };
    private ProjectHelper _projectHelper;
    private RectangleCoords xyRecCoords = new(185, 157, 433, 437);
    private Spinners _spinner;

    public CancelTakeoffInPrimaryDrawingWindow(AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage, AssembliesHelper assembliesHelper, AuditTrailPage auditTrailPage,
      CommonHelper commonHelper, EstimateItemsHelper estimateItemsHelper, FavoritesHelper favoritesHelper, GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage, GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper, GraphicalTakeOffHelper graphicalTakeOffHelper,
      CanvasAnnotationHelper canvasAnnotationHelper, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage, CustomItemPage customItemPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage, ProjectHelper projectHelper, Spinners spinner)
    {
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
      _assembliesHelper = assembliesHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _commonHelper = commonHelper;
      _customItemPage = customItemPage;
      _estimateItemsHelper = estimateItemsHelper;
      _favoritesHelper = favoritesHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _projectHelper = projectHelper;
      _spinner = spinner;
    }

    [When(@"the estimator takeoff and cancel a count based Trade Service from context menu in Primary Drawing Window")]
    public void WhenTheEstimatorTakeoffAndCancelACountBasedTradeServiceFromContextMenuInPrimaryDrawingWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(contentData[1].Source, contentData[1].CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.DrawAnnotationInCanvas(true);
      _graphicalTakeOffHelper.CancelTakeoff(false);
    }

    [When(@"the estimator takeoff and cancel a length based Trade Service from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffAndCancelALengthBasedTradeServiceFromTakeoffPanelInPrimaryApplicationWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(contentData[9].Source, contentData[9].CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.DrawAnnotationInCanvas(true);
      _graphicalTakeOffHelper.CancelTakeoff(true);
    }

    [When(@"the estimator takeoff and cancel a Count based item library from context menu in Primary Drawing Window")]
    public void WhenTheEstimatorTakeoffAndCancelACountBasedItemLibraryFromContextMenuInPrimaryDrawingWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_countItemlibraryData.Source, _countItemlibraryData.CatalogNumber);
      _commonHelper.TakeOffItemLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.DrawAnnotationInCanvas(true);
      _graphicalTakeOffHelper.CancelTakeoff(false);
    }

    [When(@"the estimator takeoff and cancel a length based item library from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffAndCancelALengthBasedItemLibraryFromTakeoffPanelInPrimaryApplicationWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_countItemlibraryData.Source, _countItemlibraryData.CatalogNumber);
      _commonHelper.TakeOffItemLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.DrawAnnotationInCanvas(true);
      _graphicalTakeOffHelper.CancelTakeoff(true);
    }

    [When(@"the estimator takeoff and cancel a Count based Trade Service item from Favorites context menu in Primary Drawing Window")]
    public void WhenTheEstimatorTakeoffAndCancelACountBasedTradeServiceItemFromFavoritesContextMenuInPrimaryDrawingWindow()
    {
      _commonHelper.CommonStepsToOnlyCreateAFavoriteItemAndAddDrawingInAnEstimate(contentData[34]);
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _favoritesHelper.SearchForFavoritesInGraphical();
      _commonHelper.TakeOffMyContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.DrawAnnotationInCanvas(true);
      _graphicalTakeOffHelper.CancelTakeoff(false);
    }

    [When(@"the estimator takeoff and cancel a Length based Trade Service item from Favorites takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffAndCancelALengthBasedTradeServiceItemFromFavoritesTakeoffPanelInPrimaryApplicationWindow()
    {
      _commonHelper.CommonStepsToOnlyCreateAFavoriteItemAndAddDrawingInAnEstimate(contentData[35]);
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _favoritesHelper.SearchForFavoritesInGraphical();
      _commonHelper.TakeOffMyContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.DrawAnnotationInCanvas(true);
      _graphicalTakeOffHelper.CancelTakeoff(true);
    }

    [When(@"the estimator takeoff and cancel a count only Assembly Item from context menu in Primary Drawing Window")]
    public void WhenTheEstimatorTakeoffAndCancelACountOnlyAssemblyItemFromContextMenuInPrimaryDrawingWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(contentData[4].Source, contentData[4].SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.DrawAnnotationInCanvas(true);
      _graphicalTakeOffHelper.CancelTakeoff(false);
    }

    [When(@"the estimator takeoff and cancel a length only Assembly Item from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffAndCancelALengthOnlyAssemblyItemFromTakeoffPanelInPrimaryApplicationWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(contentData[7].Source, contentData[7].SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.DrawAnnotationInCanvas(true);
      _graphicalTakeOffHelper.CancelTakeoff(true);
    }

    [When(@"the estimator takeoff and cancel a Count based Estimate Item from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorTakeoffAndCancelACountBasedEstimateItemFromTakeoffPanelInPrimaryApplicationWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateEstimateItemUsingCoordinatesInTheCanvas(_createCountBasedCustomItem, drawingPointCoords, true, true, true);
    }

    [When(@"the estimator takeoff and cancel a Length based Estimate Item from context menu in Primary Drawing Window")]
    public void WhenTheEstimatorTakeoffAndCancelALengthBasedEstimateItemFromContextMenuInPrimaryDrawingWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateEstimateItemUsingCoordinatesInTheCanvas(_createCountBasedCustomItem, drawingPointCoords, true, false);
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _graphicalTakeOffHelper.CancelTakeoff(false);
    }

    [When(@"the estimator cancels takeoff of a count based Trade Service from context menu in Primary Drawing Window")]
    public void WhenTheEstimatorCancelsTakeoffOfACountBasedTradeServiceFromContextMenuInPrimaryDrawingWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(contentData[1].Source, contentData[1].CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _graphicalTakeOffHelper.CancelTakeoff(false);
    }

    [When(@"the estimator cancels takeoff of a Length based Trade Service from takeoff panel in Primary Application Window")]
    public void WhenTheEstimatorCancelsTakeoffOfALengthBasedTradeServiceFromTakeoffPanelInPrimaryApplicationWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(contentData[9].Source, contentData[9].CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _graphicalTakeOffHelper.CancelTakeoff(true);
    }

    [Then(@"the annotation is deleted from the Primary Drawing Window")]
    public void ThenTheAnnotationIsDeletedFromThePrimaryDrawingWindow()
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen());
    }

    [Then(@"the item is not added to the Drawing Legend")]
    public void ThenTheItemIsNotAddedToTheDrawingLegend()
    {
      _graphicalTakeoffAnnotationPage.ClickDrawingLegendButton();
      Assert.False(_graphicalTakeoffAnnotationPage.IsDrawingLegendClicked());
    }

    [Then(@"the takeoff item panel is closed")]
    public void ThenTheTakeoffItemPanelIsClosed()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      Assert.False(_addTakeoffItemSidePanelPage.IsSidePanelDisplayed());
    }

    [Then(@"the item is not added to the Estimate Items grid")]
    public void ThenTheItemIsNotAddedToTheEstimateItemsGrid()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      Assert.Equal(0, _customItemPage.ReturnNoOfRowsInGrid());
    }

    [Then(@"the item is not added to the Audit Trail in the Primary Application Window")]
    public void ThenTheItemIsNotAddedToTheAuditTrailInThePrimaryApplicationWindow()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForNoDataTextToBeVisible();
      Assert.Contains(contentData[0].NoData, _auditTrailPage.ReturnTextForNoData());
      _graphicalTakeOffHelper.CombineWindows();
      _projectHelper.DeleteAllProjects();
    }
  }
}
