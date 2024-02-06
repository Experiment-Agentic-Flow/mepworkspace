using hcui_e2e.Helpers.CustomAssembly;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Helpers.FavoritesLists;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Helpers.NewFavoritesLists;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Helpers.Takeoff.Library.TradeService;
using hcui_e2e.Helpers.Takeoff.TakeoffFavoritesHelper;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.TestData;
using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Canvas;
using MEP.automation.assemblyLibrary.Helpers.Assemblies;
using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helpers.Common
{
  public class CommonHelper
  {
    private AssembliesHelper _assembliesHelper;
    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasCoordinates canvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasDrawings canvasDrawing = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];
    private CanvasSetupHelper _canvasSetupHelper;
    private ContentSearchPage _contentSearchPage;
    private CustomAssemblyHelper _customAssemblyHelper;
    private CustomItemHelper.CustomItemHelper _customItemHelper;
    private DrawingHelper.DrawingHelper _hcuiDrawingHelper;
    private DrawingScale scale = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    private DrawingsHelper _lcuiDrawingHelper;
    private EstimateHelper _estimateHelper;
    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private EstimateLineItemData _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private EstimateLineItemData _countBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[6];
    private EstimateLineItemData _itemLibrary = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private EstimateLineItemData _lengthBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private EstimateLineItemData _lengthBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[10];
    private EstimateLineItemData naElecItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private EstimateLineItemData naElecItem_lengthBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private EstimatesPage _estimatesPage;
    private FavoritesListsHelper _favoritesListsHelper;
    private FavoritesListsPage _favoritesListsPage;
    private GraphicalTakeOffHelper.GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private int[] xyCoords = { 200, 200, 400, 400 };
    private ItemHelper _itemHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private LinkAndUnlinkAnnotationPage _linkAndUnlinkAnnotationPage;
    private List<EstimateLineItemData> customItemDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private NavigationHelper _navigationHelper;
    private NavigationMenuPage _navigationMenuPage;
    private NewFavoritesListsHelper _newFavoritesListsHelper;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private static NewFavoritesDataModel favoritesName = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"))[0];
    private string _favoritesListName = "TestFirstListName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string _scenarioRegionIndustry;
    private string favoriteListName = favoritesName.FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string quantity = "  10  ";
    private TakeoffAssembliesHelper _takeoffAssembliesHelper;
    private TakeoffFavoritesHelper _takeoffFavoritesHelper;
    private TakeoffItemLibraryHelper _takeoffItemLibraryHelper;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private TakeoffTradeServiceHelper _takeoffTradeServiceHelper;
    private UserSettingsHelper _userSettingsHelper;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public CommonHelper(
      AuditTrailPage auditTrailPage, AssembliesHelper assembliesHelper, CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage, DrawingsHelper lcuiDrawingsHelper,
      CanvasSetupHelper canvasSetupHelper, ContentSearchPage contentSearchPage, CustomItemHelper.CustomItemHelper customItemHelper,
      ContentSearchHelper contentSearchHelper, DrawingHelper.DrawingHelper hcuiDrawingHelper,
      EstimateHelper estimateHelper, EstimatesPage estimatesPage,
      FavoritesListsPage favoritesListsPage,
      GraphicalTakeOffHelper.GraphicalTakeOffHelper graphicalTakeOffHelper,
      ItemHelper itemHelper, FavoritesListsHelper favoritesListsHelper, ScenarioContext scenarioContext,
      ItemLibraryHelper itemLibraryHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      LinkAndUnlinkAnnotationPage linkAndUnlinkAnnotationPage, NavigationMenuPage navigationMenuPage,
      NewFavoritesListsHelper newFavoritesListsHelper,
      ProjectHelper projectHelper, TakeoffOptionsPage takeoffOptionsPage,
      Spinners spinners, WaitHelper waitHelper, UserSettingsHelper userSettingsHelper, CustomAssemblyHelper customAssemblyHelper
      )
    {
      _assembliesHelper = assembliesHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasSetupHelper = canvasSetupHelper;
      _contentSearchPage = contentSearchPage;
      _customAssemblyHelper = customAssemblyHelper;
      _customItemHelper = customItemHelper;
      _estimateHelper = estimateHelper;
      _estimatesPage = estimatesPage;
      _favoritesListsHelper = favoritesListsHelper;
      _favoritesListsPage = favoritesListsPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _hcuiDrawingHelper = hcuiDrawingHelper;
      _itemHelper = itemHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _lcuiDrawingHelper = lcuiDrawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _linkAndUnlinkAnnotationPage = linkAndUnlinkAnnotationPage;
      _navigationHelper = navigationHelper;
      _navigationMenuPage = navigationMenuPage;
      _newFavoritesListsHelper = newFavoritesListsHelper;
      _projectHelper = projectHelper;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
      _takeoffAssembliesHelper = takeoffAssembliesHelper;
      _takeoffFavoritesHelper = takeoffFavoritesHelper;
      _takeoffItemLibraryHelper = takeoffItemLibraryHelper;
      _takeoffOptionsPage = takeoffOptionsPage;
      _takeoffTradeServiceHelper = takeoffTradeServiceHelper;
      _userSettingsHelper = userSettingsHelper;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    public void CancelTakeoffContent(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, string regionIndustry = "USElec")
    {
      CommonStepsToTakeoff(content, quantity, takeoffAssembly, regionIndustry);
      _contentSearchPage.ClickCancelButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsAfterTakeoff()
    {
      _contentSearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsAfterTakeoffAssemblyLibrary()
    {
      _projectHelper.DeleteAllProjects();
      _navigationMenuPage.ClickAssemblyLibraryLink();
      _assembliesHelper.DeleteAllFolders();
    }

    public void CommonStepsBeforeTakeoffAssemblyLibrary()
    {
      _navigationMenuPage.ClickAssemblyLibraryLink();
      _assembliesHelper.CreateAssemblyInEstimation(_assemblyBuilderData.folderUniqueName, 0, _assemblyBuilderData.assemblyNameHCUI, _assemblyBuilderData.itemName);
    }

    public void CommonStepsTillMCAATakeOffWithoutDrawings()
    {
      _userSettingsHelper.UpdateMCAAToken();
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateMechanicalMCAAEstimate();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    public void CommonStepsTillTakeOffWithDrawings()
    {
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate();
      _takeoffOptionsPage.ClickContinueWithDrawingButton();
    }

    public void CommonStepsTillTakeOffWithoutDrawings()
    {
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    public void CommonStepsToAddACountBasedItemLibraryItemToFavorite()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem);
      NavigateToAppropriateFavoritesPage(naElecItem);
    }

    public void CommonStepsToAddALengthBasedItemLibraryItemToFavorite()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem_lengthBased, true);
      NavigateToAppropriateFavoritesPage(naElecItem_lengthBased);
    }

    public void CommonStepsToChangeTheCanvasScaleInGraphicalTakeoff()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _waitHelper.PowerNap("large");
      _hcuiDrawingHelper.ClickCanvasScaleDropdownSelectScale(0, scale.oneSixteenthToOne);
    }

    public void CommonStepsToContextMenuCommit()
    {
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToDrawInCanvasAndContextMenuCommit()
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      CommonStepsToContextMenuCommit();
    }

    public void CommonStepsToDrawInCanvasUsingCanvasToolCountIcon()
    {
      int[] xyCoords = { 500, 373, 600, 250 };
      _linkAndUnlinkAnnotationPage.ClickCanvasToolCountIcon();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      CommonStepsToContextMenuCommit();
    }

    public void CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon()
    {
      int[] xyCoords = { 500, 373, 600, 250 };
      _linkAndUnlinkAnnotationPage.ClickCanvasToolLengthIcon();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      CommonStepsToContextMenuCommit();
    }

    public void CommonStepsToEnterDataInTakeoffPanel(EstimateLineItemData content, string quantity, bool takeoffAssembly = false)
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      if (takeoffAssembly == false)
      {
        _contentSearchPage.EnterDataInQuantityTextbox("0");
        _contentSearchPage.EnterDataInQuantityTextbox(quantity);
        _contentSearchPage.WaitForPriceFieldToBeVisible();
      }
      else
      {
        _contentSearchPage.WaitForPriceFieldToBeVisible();

        switch (content.MeasureType)
        {
          case "Count Based":
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxDisabled();
            break;

          case "Length Based":
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            _contentSearchPage.IsCountQuantityTextBoxDisabled();
            break;

          default:
            _contentSearchPage.IsCountQuantityTextBoxEnabled();
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxEnabled();
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            break;
        }
      }
      if (content.WorkBreakdown != "")
      {
        _wbsHelper.SetWBSTag(content.WorkBreakdown);
      }
    }

    public void CommonStepsToSearchForLibrariesInGraphicalTakeOff(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickLibraryLink();
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    public void CommonStepsToTakeoff(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, string regionIndustry = "USElec")
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      if (regionIndustry == RegionIndustry.USMech.ToString() && _contentSearchPage.IsSelectSizeDropDownDisplayed())
      {
        _contentSearchPage.ClickSelectSizeDropdown();
        _contentSearchPage.SelectSize(content.Size);
      }

      if (takeoffAssembly == false)
      {
        _contentSearchPage.EnterDataInQuantityTextbox("0");
        _contentSearchPage.WaitForPriceFieldToBeVisible();
        _contentSearchPage.EnterDataInQuantityTextbox(quantity);
        _contentSearchPage.WaitForPriceFieldToBeVisible();
      }
      else
      {
        _contentSearchPage.WaitForPriceFieldToBeVisible();

        switch (content.MeasureType)
        {
          case "Count Based":
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxDisabled();
            break;

          case "Length Based":
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            _contentSearchPage.IsCountQuantityTextBoxDisabled();
            break;

          default:
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            break;
        }
      }
      if (content.WorkBreakdown != "")
      {
        _wbsHelper.SetWBSTag(content.WorkBreakdown);
      }
    }

    public void CommonStepsToTakeoffACountBasedCustomItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _countBasedCustomItem);
    }

    public void CommonStepsToTakeoffACountBasedCustomItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateCustomItemUsingCoordinatesInTheCanvas(_countBasedCustomItem, xyCoords);
      CommonStepsToContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInFullscreen()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem);
      NavigateToAppropriateFavoritesPage(naElecItem);
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffFavoritesHelper.SearchForFavorites();
      Takeoff(naElecItem, quantity);
    }

    public void CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInGraphical()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem);
      NavigateToAppropriateFavoritesPage(naElecItem);
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffFavoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountBasedItemLibraryItemInFullscreen()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem);
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffItemLibraryHelper.SearchForItemLibrary(naElecItem.Source);
      _itemHelper.TakeoffItem(naElecItem, quantity);
      CommonStepsAfterTakeoff();
    }

    public void CommonStepsToTakeoffACountBasedItemLibraryItemInGraphical()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem);
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      SearchForLibraryInGraphicalTakeOff(naElecItem.Source, naElecItem.CatalogNumber);
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInFullscreen()
    {
      NavigateToAppropriateFavoritesPage(_countBasedTradeServiceFavoriteItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffFavoritesHelper.SearchForFavorites();
      Takeoff(_countBasedTradeServiceFavoriteItem, quantity);
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInGraphical()
    {
      NavigateToAppropriateFavoritesPage(_countBasedTradeServiceFavoriteItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffFavoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffTradeServiceHelper.SearchForContent(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      Takeoff(_countBasedTradeServiceContent, quantity, true);
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffAssembliesHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      Takeoff(_countBasedAssembly, quantity, true);
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffAssembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyItemInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffAssembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_countBasedAssembly, quantity, true);
      CommonStepsAfterTakeoff();
      CommonStepsToDrawInCanvasUsingCanvasToolCountIcon();
    }

    public void CommonStepsToTakeoffALengthAndCountAssemblyItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffAssembliesHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      Takeoff(_lengthAndCountBasedAssembly, quantity, true);
    }

    public void CommonStepsToTakeoffALengthAndCountAssemblyItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffAssembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthAndCountAssemblyItemInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffAssembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_lengthAndCountBasedAssembly, quantity, true);
      CommonStepsAfterTakeoff();
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon();
    }

    public void CommonStepsToTakeoffALengthBasedCustomItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _lengthBasedCustomItem);
    }

    public void CommonStepsToTakeoffALengthBasedCustomItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateCustomItemUsingCoordinatesInTheCanvas(_lengthBasedCustomItem, xyCoords);
      CommonStepsToContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInFullscreen()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem_lengthBased, true);
      NavigateToAppropriateFavoritesPage(naElecItem_lengthBased);
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffFavoritesHelper.SearchForFavorites();
      Takeoff(naElecItem_lengthBased, quantity);
    }

    public void CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphical()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem_lengthBased, true);
      NavigateToAppropriateFavoritesPage(naElecItem_lengthBased);
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffFavoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedItemLibraryItemInFullscreen()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem_lengthBased, true);
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffItemLibraryHelper.SearchForItemLibrary(naElecItem_lengthBased.Source);
      _itemHelper.TakeoffItem(naElecItem_lengthBased, quantity);
      CommonStepsAfterTakeoff();
    }

    public void CommonStepsToTakeoffALengthBasedItemLibraryItemInGraphical()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem_lengthBased, true);
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      SearchForLibraryInGraphicalTakeOff(naElecItem_lengthBased.Source, naElecItem_lengthBased.CatalogNumber);
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInFullscreen()
    {
      NavigateToAppropriateFavoritesPage(_lengthBasedTradeServiceFavoriteItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffFavoritesHelper.SearchForFavorites();
      Takeoff(_lengthBasedTradeServiceFavoriteItem, quantity);
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInGraphical()
    {
      NavigateToAppropriateFavoritesPage(_lengthBasedTradeServiceFavoriteItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffFavoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffTradeServiceHelper.SearchForContent(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      Takeoff(_lengthBasedTradeService, quantity, true);
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_lengthBasedTradeService, quantity, true);
      CommonStepsAfterTakeoff();
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon();
    }

    public void CommonStepsToTakeoffALengthOnlyAssemblyItemAfterAddingFavoriteItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      _customAssemblyHelper.AddFavoriteToCustomAssembly();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthOnlyAssemblyItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _takeoffAssembliesHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      Takeoff(_lengthBasedAssembly, quantity, true);
    }

    public void CommonStepsToTakeoffALengthOnlyAssemblyItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffAssembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthOnlyAssemblyItemInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffAssembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_lengthBasedAssembly, quantity, true);
      CommonStepsAfterTakeoff();
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon();
    }

    public void CommonStepsToTakeoffAMultipleCustomItemsInFullscreen()
    {
      var _customItems = new List<EstimateLineItemData>() { customItemDataList[10], customItemDataList[9], customItemDataList[1] };
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      for (int i = 0; i < _customItems.Count; i++)
      {
        _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customItems[i]);
      }
    }

    public void CommonStepsToTakeoffAMultipleCustomItemsInGraphical()
    {
      var _customItems = new List<EstimateLineItemData>() { customItemDataList[10], customItemDataList[9], customItemDataList[1] };
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickCustomItemsLink();
      for (int i = 0; i < _customItems.Count; i++)
      {
        _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customItems[i]);
      }
    }

    public void CommonStepsToTakeoffCountOnlyAssemblyItemsWithMultipleDrawingsAndNoDrawingInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();

      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffAssembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();

      _leftHandNavigationPanelPage.ClickDrawingsLink();

      CommonStepsToUploadAMultiPageDrawingAndSetScale();
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _takeoffAssembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
      _auditTrailPage.ClickAuditTrailLink();
      _takeoffAssembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();

      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(0);
      _takeoffAssembliesHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _takeoffAssembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_countBasedAssembly, quantity, true);
      CommonStepsAfterTakeoff();
    }

    public void CommonStepsToTakeoffMultipleTradeserviceitemsInGraphical()
    {
      CommonStepsToTakeoffACountBasedTradeServiceItemInGraphical();
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(_lengthBasedTradeService.CatalogNumber);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToUploadAMultiPageDrawingAndSetScale()
    {
      _lcuiDrawingHelper.UploadAnyDrawing(canvasDrawing.multiPageDrawing1, FileExtension.Png);
      _lcuiDrawingHelper.WaitForDrawingToBeUploaded(canvasDrawing.multiPageDrawing1);
      _hcuiDrawingHelper.ClickScaleDropdownSelectScale(0, scale.oneEighthToOne);
    }

    public void CommonStepsToUploadASinglePageDrawingAndSetScale()
    {
      _lcuiDrawingHelper.UploadAnyDrawing(canvasDrawing.singlePageDrawing, FileExtension.Png);
      _lcuiDrawingHelper.WaitForDrawingToBeUploaded(canvasDrawing.singlePageDrawing);
      _hcuiDrawingHelper.ClickScaleDropdownSelectScale(0, scale.oneEighthToOne);
    }

    public void NavigateToAppropriateFavoritesPage(EstimateLineItemData searchItem)
    {
      if (_favoritesListsPage.IsMyContentMenuIsCollapsed())
      {
        _favoritesListsPage.ClickMenuMyContent();
      }
      if (_favoritesListsPage.CheckForFavoritesLists())
      {
        _favoritesListsHelper.CommonMethodToCreateFavoriteList(_favoritesListName);
        _favoritesListsHelper.AddItemsToAFavoritesList(_scenarioRegionIndustry, searchItem);
      }
      else
      {
        _newFavoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, toastMessageDataList[4], favoriteListName, toastMessageDataList[3]);
        _newFavoritesListsHelper.AddItemsToAFavoritesList(_scenarioRegionIndustry, searchItem, toastMessageDataList[5]);
      }
    }

    public void NavigateToPrimaryApplicationWindow()
    {
      _navigationHelper.SwitchBowserTabs(0);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void NavigateToPrimaryDrawingWindow()
    {
      _navigationHelper.SwitchBowserTabs(1);
    }

    public void SearchForLibraryInGraphicalTakeOff(string contentSource, string catalogNumber)
    {
      CommonStepsToSearchForLibrariesInGraphicalTakeOff(contentSource);
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void Takeoff(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, string regionIndustry = "USElec")
    {
      CommonStepsToTakeoff(content, quantity, takeoffAssembly, regionIndustry);
      CommonStepsAfterTakeoff();
    }

    public void TakeOffLibraryContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalLibrary();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void TakeOffMyContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalMyContent();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
