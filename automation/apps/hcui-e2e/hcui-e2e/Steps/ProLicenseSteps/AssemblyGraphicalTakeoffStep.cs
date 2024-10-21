using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.SearchAndReplace;
using hcui_e2e.TestData;
using MEP.automation.assemblyLibrary.Helpers.AssemblyBuilder;
using MEP.automation.assemblyLibrary.Pages.AssemblyBuilder;
using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ProFeatureSteps
{
  [Binding]
  public class AssemblyGraphicalTakeoffStep
  {
    private AddItemsToFavoritesListsPage _addItemsToFavoritesListsPage;
    private AssembliesHelper _assembliesHelper;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private MEP.automation.assemblyLibrary.Helpers.Assemblies.AssembliesHelper _assemblyLibraryHelper;
    private AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentSearchPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private FavoritesListsPage _favoritesListsPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private ItemsPage _itemsPage;
    private NavigationMenuPage _navigationMenuPage;
    private string _scenarioRegionIndustry;
    private SearchAndReplacePage _searchAndReplacePage;
    private Spinners _spinner;

    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private DrawingData canvasDrawing = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];
    private List<EstimateLineItemData> proLicenseAuditTrailData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseAuditTrailData.json"));
    private List<EstimateLineItemData> proLicenseSummaryGridData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseSummaryGridData.json"));
    private DefaultDrawingScales scale = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[2];

    private PointCoords[] drawingPointCoords = { new(207, 200), new(407, 400) };
    private string absolute = "Absolute";
    private string assemblyFavoriteListName = "AssemblyFavoriteListName";
    private string assemblyLibrary = "Assembly Library";
    private string assemblyLibraryFolderName = "AssemblyLibraryFolderName";
    private string customLibrary = "Custom Library";
    private string customLibraryListName = "CustomLibraryListName";
    private string favoritesLists = "Favorites Lists";
    private string itemLibrary = "Item Library";

    public AssemblyGraphicalTakeoffStep(AddItemsToFavoritesListsPage addItemsToFavoritesListsPage, AssembliesHelper assembliesHelper, AssemblyBuilderHelper assemblyBuilderHelper,
      AssemblyBuilderPage assemblyBuilderPage, MEP.automation.assemblyLibrary.Helpers.Assemblies.AssembliesHelper assemblyLibraryHelper, AssertHelper assertHelper,
      CanvasAnnotationHelper canvasAnnotationHelper, CommonHelper commonHelper, ContentSearchPage contentSearchPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper, FavoritesListsPage favoritesListsPage, ItemsPage itemsPage, NavigationMenuPage navigationMenuPage,
      ScenarioContext scenarioContext, SearchAndReplacePage searchAndReplacePage, Spinners spinner)
    {
      _addItemsToFavoritesListsPage = addItemsToFavoritesListsPage;
      _assembliesHelper = assembliesHelper;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assemblyBuilderPage = assemblyBuilderPage;
      _assemblyLibraryHelper = assemblyLibraryHelper;
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _commonHelper = commonHelper;
      _contentSearchPage = contentSearchPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _favoritesListsPage = favoritesListsPage;
      _itemsPage = itemsPage;
      _navigationMenuPage = navigationMenuPage;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _searchAndReplacePage = searchAndReplacePage;
      _spinner = spinner;
    }

    #region When statements

    [When(@"the estimator adds absolute item to assembly in graphical takeoff")]
    public void WhenTheEstimatorAddsAbsoluteItemToAssemblyInGraphicalTakeoff()
    {
      StepsToCreateAssemblyAndStartGraphicalTakeoffOfAssembly();
      _contentSearchPage.ClickPlusSign();
      _assemblyBuilderHelper.AddItemToTakeoff(_assemblyBuilderData.itemName, 1, 4);
      _assemblyBuilderHelper.ChangeBase(0, absolute);
      StepsToFinishGraphicalTakeoff(proLicenseAuditTrailData[8].ItemDescription);
    }

    [When(@"the estimator adds custom library to assembly in graphical takeoff")]
    public void WhenTheEstimatorAddsCustomLibraryToAssemblyInGraphicalTakeoff()
    {
      CreateItemLibraryToBeUsedInAssembly();
      CreateAssemblyFromCustomLibrary();
      StepsToGetToCanvas();
      _assembliesHelper.CommonStepsToSearchForAssemblies(proLicenseAuditTrailData[0].Source, proLicenseAuditTrailData[0].SearchString);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAnyDataRow(2);
      _contentSearchPage.ClickTakeoffButton();
      StepsToFinishGraphicalTakeoff(proLicenseAuditTrailData[9].ItemDescription);
    }

    [When(@"the estimator takes off favorite assembly in graphical takeoff")]
    public void WhenTheEstimatorTakesOffFavoriteAssemblyInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsBeforeTakeoffAssemblyLibrary();
      CreateFavoritesListsForAssembly();
      StepsToGetToCanvas();
      _contentSearchPage.ClickFavoritesLink();
      _searchAndReplacePage.ClickItemListName(1);
      _addItemsToFavoritesListsPage.ClickGrid(proLicenseAuditTrailData[0].SearchString);
      _contentSearchPage.ClickTakeoffButton();
      StepsToFinishGraphicalTakeoff(proLicenseAuditTrailData[6].ItemDescription);
    }

    [When(@"the estimator adds item to assembly in graphical takeoff")]
    public void WhenTheEstimatorAddsItemToAssemblyInGraphicalTakeoff()
    {
      StepsToCreateAssemblyAndStartGraphicalTakeoffOfAssembly();
      _contentSearchPage.ClickPlusSign();
      _assemblyBuilderHelper.AddItemToTakeoff(_assemblyBuilderData.itemName, 1, 4);
      StepsToFinishGraphicalTakeoff(proLicenseAuditTrailData[1].ItemDescription);
    }

    [When(@"the estimator deletes an item in assembly in graphical takeoff")]
    public void WhenTheEstimatorDeletesAnItemInAssemblyInGraphicalTakeoff()
    {
      StepsToCreateAssemblyAndStartGraphicalTakeoffOfAssembly();
      _createAndTakeoffItemSliderPage.ClickDetailsDescription(0);
      _createAndTakeoffItemSliderPage.ClickDeleteButton();
      _createAndTakeoffItemSliderPage.ClickYesDeleteButton();
      StepsToFinishGraphicalTakeoff(proLicenseAuditTrailData[4].ItemDescription);
    }

    [When(@"the estimator does takeoff of an assembly in graphical takeoff")]
    public void WhenTheEstimatorDoesTakeoffOfAnAssemblyInGraphicalTakeoff()
    {
      StepsToCreateAssemblyAndStartGraphicalTakeoffOfAssembly();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointCoords);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    #endregion When statements

    #region Then statements

    [Then(@"the absolute item added to assembly in graphical takeoff displays correctly")]
    public void ThenTheAbsoluteItemAddedToAssemblyInGraphicalTakeoffDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[8], proLicenseSummaryGridData[0]);
    }

    [Then(@"the custom library added to assembly in graphical takeoff displays correctly")]
    public void ThenTheCustomLibraryAddedToAssemblyInGraphicalTakeoffDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[9], proLicenseSummaryGridData[3]);
    }

    [Then(@"the favorite assembly in graphical takeoff displays correctly")]
    public void ThenTheFavoriteAssemblyInGraphicalTakeoffDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[6], proLicenseSummaryGridData[2]);
    }

    [Then(@"the item added to the assembly in graphical takeoff displays correctly")]
    public void ThenTheItemAddedToTheAssemblyInGraphicalTakeoffDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[2], proLicenseSummaryGridData[0]);
    }

    [Then(@"the item deleted from the assembly in graphical takeoff displays correctly")]
    public void ThenTheItemDeletedFromTheAssemblyInGraphicalTakeoffDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[4], proLicenseSummaryGridData[1]);
    }

    [Then(@"the assembly in graphical takeoff displays correctly")]
    public void ThenTheAssemblyInGraphicalTakeoffDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[7], proLicenseSummaryGridData[2]);
    }

    #endregion Then statements

    #region private methods

    private void AssertHelper(string scenarioRegionIndustry, EstimateLineItemData assemblyLibraryContent, EstimateLineItemData editNetPrice)
    {
      int index = 0;
      _assertHelper.AssertHelper_AuditTrailGrid(scenarioRegionIndustry, assemblyLibraryContent, index);
      _navigationMenuPage.ClickSummaryLink();
      _assertHelper.AssertHelper_SummaryGrid(editNetPrice, index);
    }

    private void CreateAssemblyFromCustomLibrary()
    {
      _commonHelper.SelectMenuFromMyContent(assemblyLibrary);
      _assemblyLibraryHelper.AddFolder(assemblyLibraryFolderName);
      _assemblyLibraryHelper.AddAssembly(0);
      _assemblyBuilderHelper.AddAssemblyName(proLicenseAuditTrailData[0].ItemDescription);
      _assemblyBuilderPage.ClickDropdownArrow(0);
      _assemblyBuilderPage.SelectContentSource(customLibrary);
      _assemblyBuilderPage.SearchItem(_assemblyBuilderData.catalogNumber);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assemblyBuilderPage.SelectItemByCustomLibraryCatalogNumber(_assemblyBuilderData.catalogNumber);
      _assemblyBuilderPage.ClickAddItem();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assemblyBuilderHelper.SaveAssembly();
      _assemblyBuilderHelper.CloseAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void CreateFavoritesListsForAssembly()
    {
      _commonHelper.SelectMenuFromMyContent(favoritesLists);
      _favoritesListsPage.ClickAddListButton();
      _favoritesListsPage.EnterListName("AssemblyFavoriteListName");
      _favoritesListsPage.ClickCreateListButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFavoritesFirstItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addItemsToFavoritesListsPage.ClickAddItemsButton();
      _addItemsToFavoritesListsPage.ClickContentSourcesDropdownArrow();
      _addItemsToFavoritesListsPage.SelectContentSource(proLicenseAuditTrailData[0].Source);
      _addItemsToFavoritesListsPage.EnterItemSearchText(proLicenseAuditTrailData[0].SearchString);
      _addItemsToFavoritesListsPage.ClickSearchButton();
      _addItemsToFavoritesListsPage.ClickGrid(proLicenseAuditTrailData[0].SearchString);
      _addItemsToFavoritesListsPage.ClickAddToListButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addItemsToFavoritesListsPage.ClickCloseIcon();
    }

    private void CreateItemLibraryToBeUsedInAssembly()
    {
      _commonHelper.SelectMenuFromMyContent(itemLibrary);
      _favoritesListsPage.ClickAddListButton();
      _favoritesListsPage.EnterListName(customLibraryListName);
      _favoritesListsPage.ClickCreateListButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _itemsPage.ClickFirstDataRow();
      _itemsPage.ClickCreateItemButton();
      _itemsPage.EnterCatalogNumber(_assemblyBuilderData.catalogNumber);
      _itemsPage.EnterItemDescription(proLicenseAuditTrailData[0].SearchString);
      _itemsPage.EnterSize(proLicenseSummaryGridData[3].Size);
      _itemsPage.EnterMaterial(proLicenseSummaryGridData[3].Material);
      _itemsPage.EnterItemType(proLicenseSummaryGridData[3].ItemType);
      _itemsPage.EnterManufacturer(proLicenseSummaryGridData[3].Manufacturer);
      _itemsPage.EnterPrice(proLicenseSummaryGridData[3].Price);
      _itemsPage.EnterPriceUnit(proLicenseSummaryGridData[3].PriceUnit);
      _itemsPage.EnterLabor(proLicenseSummaryGridData[3].Labor);
      _itemsPage.EnterLaborUnit(proLicenseSummaryGridData[3].LaborUnit);
      _itemsPage.HitTabKey();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void StepsToCreateAssemblyAndStartGraphicalTakeoffOfAssembly()
    {
      _commonHelper.CommonStepsBeforeTakeoffAssemblyLibrary();
      StepsToGetToCanvas();
      _assembliesHelper.CommonStepsToSearchForAssemblies(proLicenseAuditTrailData[0].Source, proLicenseAuditTrailData[0].SearchString);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAnyDataRow(2);
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void StepsToFinishGraphicalTakeoff(string itemDescription)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _createAndTakeoffItemSliderPage.ClearItemDescription();
      _createAndTakeoffItemSliderPage.EnterItemDescription(itemDescription);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointCoords);
      _commonHelper.CommonStepsAfterTakeoff();
    }    

    private void StepsToGetToCanvas()
    {
      _commonHelper.CommonStepsTillTakeOffWithDrawings();
      _commonHelper.CommonStepsToUploadASinglePageDrawingAndSetScale();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    }

    #endregion private methods
  }
}
