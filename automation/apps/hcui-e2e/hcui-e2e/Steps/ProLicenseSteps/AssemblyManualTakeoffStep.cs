using hcui_e2e.Helpers.AssemblyBuilder;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Pages.AssemblyBuilder;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.SearchAndReplace;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit.Sdk;

namespace hcui_e2e.Steps.ProFeatureSteps
{
  [Binding]
  public class AssemblyManualTakeoffStep
  {
    private AddItemsToFavoritesListsPage _addItemsToFavoritesListsPage;
    private AssembliesHelper _assembliesHelper;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private Helpers.Assemblies.AssembliesHelper _assemblyLibraryHelper;
    private AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentSearchPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private DrawingsHelper _drawingHelper;
    private FavoritesListsPage _favoritesListsPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private ItemsPage _itemsPage;
    private NavigationMenuPage _navigationMenuPage;
    private string _scenarioRegionIndustry;
    private SearchAndReplacePage _searchAndReplacePage;
    private Spinners _spinner;
    private WebDriverManager _webDriverManager;
    public ActionsHelper _actionsHelper;

    private List<AssemblyLibraryData> _assemblyData = JsonConvert.DeserializeObject<List<AssemblyLibraryData>>
      (File.ReadAllText(@"TestData/AssemblyLibrary/AssemblyLibraryData.json"));

    private List<EstimateLineItemData> proLicenseAuditTrailData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseAuditTrailData.json"));

    private List<EstimateLineItemData> proLicenseSummaryGridData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseSummaryGridData.json"));

    private DefaultDrawingScales scale = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>
      (File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[2];

    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    private string absolute = "Absolute";
    private string assemblyFavoriteListName = "AssemblyFavoriteListName";
    private string assemblyLibrary = "Assembly Library";
    private string assemblyLibraryFolderName = "AssemblyLibraryFolderName";
    private string customLibrary = "Custom Library";
    private string customLibraryListName = "CustomLibraryListName";
    private string favoritesLists = "Favorites Lists";
    private string itemLibrary = "Item Library";
    private WaitHelper _waitHelper;
    private By _mepGrid = By.CssSelector("#mepGrid .dx-row.dx-freespace-row.dx-column-lines");
   
    public AssemblyManualTakeoffStep(AddItemsToFavoritesListsPage addItemsToFavoritesListsPage, AssembliesHelper assembliesHelper, AssemblyBuilderHelper assemblyBuilderHelper,
      AssemblyBuilderPage assemblyBuilderPage, hcui_e2e.Helpers.Assemblies.AssembliesHelper assemblyLibraryHelper, AssertHelper assertHelper,
      CanvasAnnotationHelper canvasAnnotationHelper, CommonHelper commonHelper, ContentSearchPage contentSearchPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage,
      DrawingsHelper drawingsHelper, FavoritesListsPage favoritesListsPage, GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper, ItemsPage itemsPage,
      NavigationMenuPage navigationMenuPage, ScenarioContext scenarioContext, SearchAndReplacePage searchAndReplacePage, Spinners spinner, WaitHelper waitHelper, WebDriverManager webDriverManager, ActionsHelper actionsHelper)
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
      _drawingHelper = drawingsHelper;
      _favoritesListsPage = favoritesListsPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _itemsPage = itemsPage;
      _navigationMenuPage = navigationMenuPage;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _searchAndReplacePage = searchAndReplacePage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
      _actionsHelper = actionsHelper;
    }

    #region Given statements

    [Given(@"the estimator navigates to Assembly Library and creates a new assembly library")]
    public void GivenTheEstimatorNavigatesToAssemblyLibraryAndCreatesANewAssemblyLibrary()
    {
      _commonHelper.CommonStepsBeforeTakeoffAssemblyLibrary();
    }

    #endregion Given statements

    #region When statements

    [When(@"the estimator adds absolute item to assembly in manual takeoff")]
    public void WhenTheEstimatorAddsAbsoluteItemToAssemblyInManualTakeoff()
    {
      StepsToCreateAssemblyAndStartManualTakeoffOfAssembly();
      _contentSearchPage.ClickPlusSign();
      _assemblyBuilderHelper.AddItemToTakeoff(_assemblyData[1].itemName, 1);
      _assemblyBuilderHelper.ChangeBase(0, absolute, 1);
      StepsToFinishManualTakeoff(proLicenseAuditTrailData[1].ItemDescription, proLicenseAuditTrailData[0].Quantity);
    }

    [When(@"the estimator adds custom library to assembly in manual takeoff")]
    public void WhenTheEstimatorAddsCustomLibraryToAssemblyInManualTakeoff()
    {
      CreateItemLibraryToBeUsedInAssembly();
      CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.CommonStepsToSearchForAssemblies(proLicenseAuditTrailData[0].Source, proLicenseAuditTrailData[0].SearchString);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      StepsToFinishManualTakeoff(proLicenseAuditTrailData[10].ItemDescription, proLicenseAuditTrailData[10].Quantity);
    }

    [When(@"the estimator takes off favorite assembly")]
    public void WhenTheEstimatorTakesOffFavoriteAssembly()
    {
      _commonHelper.CommonStepsBeforeTakeoffAssemblyLibrary();
      CreateFavoritesListsForAssembly();
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchPage.ClickFavoritesLink();
      _searchAndReplacePage.ClickItemListName(1);
      _addItemsToFavoritesListsPage.ClickGrid(proLicenseAuditTrailData[0].SearchString);
      _contentSearchPage.ClickTakeoffButton();
      StepsToFinishManualTakeoff(proLicenseAuditTrailData[5].ItemDescription, proLicenseAuditTrailData[5].Quantity);
    }

    [When(@"the estimator adds item to assembly")]
    public void WhenTheEstimatorAddsItemToAssembly()
    {
      StepsToCreateAssemblyAndStartManualTakeoffOfAssembly();
      _contentSearchPage.ClickPlusSign();
      _assemblyBuilderHelper.AddItemToTakeoff(_assemblyData[1].itemName, 1);
      StepsToFinishManualTakeoff(proLicenseAuditTrailData[1].ItemDescription, proLicenseAuditTrailData[0].Quantity);
    }

    [When(@"the estimator deletes an item in assembly")]
    public void WhenTheEstimatorDeletesAnItemInAssembly()
    {
      StepsToCreateAssemblyAndStartManualTakeoffOfAssembly();
      _createAndTakeoffItemSliderPage.ClickDetailsDescription(0);
      _createAndTakeoffItemSliderPage.ClickDeleteButton();
      _createAndTakeoffItemSliderPage.ClickYesDeleteButton();
      StepsToFinishManualTakeoff(proLicenseAuditTrailData[3].ItemDescription, proLicenseAuditTrailData[0].Quantity);
    }

    [When(@"the estimator searches and takeoff an assembly library")]
    public void WhenTheEstimatorSearchesAndTakeoffAnAssemblyLibrary()
    {
      _assembliesHelper.SearchForAssembly(proLicenseAuditTrailData[0].Source, proLicenseAuditTrailData[0].SearchString);
      _commonHelper.Takeoff(proLicenseAuditTrailData[0], proLicenseAuditTrailData[0].Quantity, true);
    }

    #endregion When statements

    #region Then statements

    [Then(@"the absolute item added to assembly in manual takeoff displays correctly")]
    public void ThenTheAbsoluteItemAddedToAssemblyInManualTakeoffDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[1], proLicenseSummaryGridData[0]);
    }

    [Then(@"the favorite assembly displays correctly")]
    public void ThenTheFavoriteAssemblyDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[5], proLicenseSummaryGridData[2]);
    }

    [Then(@"the item added to the assembly displays correctly")]
    public void ThenTheItemAddedToTheAssemblyDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[1], proLicenseSummaryGridData[0]);
    }

    [Then(@"the item deleted from the assembly displays correctly")]
    public void ThenTheItemDeletedFromTheAssemblyDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[3], proLicenseSummaryGridData[1]);
    }

    [Then(@"the custom library added to assembly in manual takeoff displays correctly")]
    public void ThenTheCustomLibraryAddedToAssemblyInManualTakeoffDisplaysCorrectly()
    {
      AssertHelper(_scenarioRegionIndustry, proLicenseAuditTrailData[10], proLicenseSummaryGridData[3]);
    }

    [Then(@"the assembly library is displayed in the audit trail")]
    public void ThenTheAssemblyLibraryIsDisplayedInTheAuditTrail()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, proLicenseAuditTrailData[0], 0);
    }

    [Then(@"the assembly library is displayed in the audit trail after user defined order")]
    public void ThenTheAssemblyLibraryIsDisplayedInTheAuditTrailAfterUserDefinedOrder()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, proLicenseAuditTrailData[11], 0);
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

    public void CreateAssemblyFromCustomLibrary()
    {
      _commonHelper.SelectMenuFromMyContent(assemblyLibrary);
      _assemblyLibraryHelper.AddFolder(assemblyLibraryFolderName, toastMessageDataList[16]);
      _assemblyLibraryHelper.AddAssembly(0);
      _assemblyBuilderHelper.AddAssemblyName(proLicenseAuditTrailData[0].ItemDescription);
      _assemblyBuilderPage.ClickDropdownArrow(0);
      _waitHelper.PowerNap("small");
      _assemblyBuilderPage.SelectContentSource(customLibrary);
      _assemblyBuilderPage.SearchItem(_assemblyData[1].catalogNumber);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assemblyBuilderPage.SelectItemByCustomLibraryCatalogNumber(_assemblyData[1].catalogNumber);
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
      _favoritesListsPage.EnterListName(assemblyFavoriteListName);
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

    public void CreateItemLibraryToBeUsedInAssembly()
    {
      _commonHelper.SelectMenuFromMyContent(itemLibrary);
      _favoritesListsPage.ClickAddListButton();
      _favoritesListsPage.EnterListName(customLibraryListName);
      _favoritesListsPage.ClickCreateListButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _itemsPage.ClickFirstDataRow();
      _itemsPage.ClickCreateItemButton();
      _itemsPage.EnterCatalogNumber(_assemblyData[1].catalogNumber);
      _itemsPage.EnterItemDescription(proLicenseAuditTrailData[0].SearchString);
      _itemsPage.EnterSize(proLicenseSummaryGridData[3].Size);
      _itemsPage.EnterMaterial(proLicenseSummaryGridData[3].Material);
      _itemsPage.EnterItemType(proLicenseSummaryGridData[3].ItemType);
      _itemsPage.EnterManufacturer(proLicenseSummaryGridData[3].Manufacturer);
      _itemsPage.EnterPrice(proLicenseSummaryGridData[3].Price);
      _itemsPage.EnterPriceUnit(proLicenseSummaryGridData[3].PriceUnit);
      _itemsPage.EnterLabor(proLicenseSummaryGridData[4].Labor);
      _itemsPage.EnterLabor2(proLicenseSummaryGridData[4].Labor2);
      _itemsPage.EnterLabor3(proLicenseSummaryGridData[4].Labor3);
      _itemsPage.EnterNecaNormal(proLicenseSummaryGridData[4].NecaNormal);
      _itemsPage.EnterNecaDifficult(proLicenseSummaryGridData[4].NecaDifficult);
      _itemsPage.EnterNecaVeryDifficult(proLicenseSummaryGridData[4].NecaVeryDifficult);
      _itemsPage.EnterLaborUnit(proLicenseSummaryGridData[3].LaborUnit);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
      _actionsHelper.DoubleClick(_mepGrid);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void StepsToCreateAssemblyAndStartManualTakeoffOfAssembly()
    {
      _commonHelper.CommonStepsBeforeTakeoffAssemblyLibrary();
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.SearchForAssembly(proLicenseAuditTrailData[0].Source, proLicenseAuditTrailData[0].SearchString);
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void StepsToFinishManualTakeoff(string itemDescription, string quantity)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _createAndTakeoffItemSliderPage.ClearItemDescription();
      _createAndTakeoffItemSliderPage.EnterItemDescription(itemDescription);
      _contentSearchPage.EnterDataInCountTextbox(quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    #endregion private methods
  }
}
