using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Helpers.Takeoff.EstimateAssemblies;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Helpers.Takeoff.Library.TradeService;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Helpers.Typicals;
using hcui_e2e.Model;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.TestData;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Helpers.Common
{
  public class CommonHelper
  {
    private static FavoritesDataModel favoritesName = JsonConvert.DeserializeObject<List<FavoritesDataModel>>(File.ReadAllText(@"TestData/FavoritesLists/FavoritesLists.json"))[0];
    private Takeoff.Assemblies.AssembliesHelper _assembliesHelper;
    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private hcui_e2e.Helpers.Assemblies.AssembliesHelper _assemblyLibraryHelper;
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private ContentSearchPage _contentSearchPage;
    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _countBasedAssemblyCompanyNetprice = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[56];
    private EstimateLineItemData _countBasedAssemblyDiscountMultiplier = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[57];
    private EstimateLineItemData _countBasedTrimbleAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[71];
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private EstimateLineItemData _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private EstimateLineItemData _countBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[5];
    private EstimateLineItemData _countBasedTradeServiceFavoriteItemWithCompanyPriceOrLabor = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[42];
    private EstimateAssembliesHelper _estimateAssembliesHelper;
    private EstimateHelper _estimateHelper;
    private EstimateItemsHelper _estimateItemsHelper;
    private EstimatesPage _estimatesPage;
    private FavoritesHelper _favoritesHelper;
    private FavoritesListsPage _favoritesListsPage;
    private GraphicalTakeOffHelper.GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private GeneralExpensesPage _generalExpensesPage;
    private GeneralExpensesHelper _generalExpensesHelper;
    private RentalEquipmentPage _rentalEquipmentPage;
    private RentalEquipmentHelper _rentalEquipmentHelper;
    private SubContractorsHelper _subContractorsHelper;
    private DrawingHelper.DrawingHelper _hcuiDrawingHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private DrawingsHelper _lcuiDrawingHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private EstimateLineItemData _lengthBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private EstimateLineItemData _lengthBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[10];
    private ItemLibraryPage _itemLibraryPage;
    private LinkAndUnlinkAnnotationPage _linkAndUnlinkAnnotationPage;
    private NavigationMenuPage _navigationMenuPage;
    private FavoritesListsPage _newFavoritesListsPage;
    private ProjectHelper _projectHelper;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private TradeServiceHelper _tradeServiceHelper;
    private SummaryHelper _summaryHelper;
    private SummaryPage _summaryPage;
    private UserSettingsHelper _userSettingsHelper;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;
    private EstimateWBSHelper _estimateWbsHelper;
    private TypicalsHelper _typicalsHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeOffPage _graphicalTakeoffPage;
    private CanvasCoordinates canvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    private DrawingData canvasDrawing = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];
    private List<EstimateLineItemData> customItemDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private string favoriteListName = favoritesName.FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private EstimateLineItemData naElecItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private EstimateLineItemData naElecItem_lengthBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private string quantity = "  10  ";
    private string quantityAssembly = "  1  ";
    private DefaultDrawingScales scale = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[2];
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private PointCoords[] drawingPointCoords = { new(207, 200), new(407, 400) };
    private PointCoords[] drawingPoint3Coords = { new(207, 200), new(407, 400), new(607, 600) };
    private PointCoords[] offsetDrawingPointCoords = { new(807, 200), new(1007, 400) };
    private PointCoords[] offsetDrawingPoint3Coords = { new(807, 200), new(1007, 400), new(1207, 600) };
    private PointCoords[] offsetSinglePointCoordsSelection = { new(1007, 400) };
    private PointCoords[] singlePointCoordsSelection = { new(407, 400) };
    private PointCoords[] drawingPointCoordsForBends = { new(207, 200), new(407, 400), new(950, 600), new(950, 400) };
    private string firstFavoriteListName = favoritesData[0].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private static List<FavoritesDataModel> favoritesData = JsonConvert.DeserializeObject<List<FavoritesDataModel>>(File.ReadAllText(@"TestData/FavoritesLists/FavoritesLists.json"));
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private int listIndex = 0;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/GeneralExpenses.json"));
    private List<CloseoutLineItemData> rentalEquipmentDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/RentalEquipment.json"));
    private List<CloseoutLineItemData> subcontractorDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/SubContractors.json"));
    private List<EstimateLineItemData> tradeserviceItemDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<EstimateLineItemData> _initialValuesForTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private EstimateLineItemData _initialValuesTradeServiceItemForTrimbleAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[60];
    private int index = 0;
    private CreateEstimateDataModel _createLabor3EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[10];
    private CreateEstimateDataModel _createLabor2EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[9];
    private CreateEstimateDataModel _createMechanicalLabor1EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[11];
    private CreateEstimateDataModel _createMechanicalLabor2EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[12];
    private CreateEstimateDataModel _createMechanicalLabor3EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[13];
    private EstimateLineItemData areaSetup = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/WBSData.json"))[2];
    private EstimateLineItemData phaseSetup = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/WBSData.json"))[3];
    private static List<DrawingData> drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"));
    private DrawingData multiPageDrawings = drawings[0];
    private string wbsAreaTag = "Area1";
    private string wbsPhaseTag = "Phase1";
    private EstimateLineItemData _lengthBasedTradeService1 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[74];
    private EstimateLineItemData _lengthBasedTradeService2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[75];

    public CommonHelper(
      AuditTrailPage auditTrailPage, hcui_e2e.Helpers.Assemblies.AssembliesHelper assemblyLibraryHelper,
      CanvasAnnotationHelper canvasAnnotationHelper, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage, DrawingsHelper lcuiDrawingsHelper,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper, ContentSearchPage contentSearchPage,
      DrawingHelper.DrawingHelper hcuiDrawingHelper,
      EstimateHelper estimateHelper, EstimatesPage estimatesPage, ItemLibraryPage itemLibraryPage,
      EstimateItemsHelper estimateItemsHelper, WBSHelper wbsHelper,
      FavoritesListsPage favoritesListsPage,
      GraphicalTakeOffHelper.GraphicalTakeOffHelper graphicalTakeOffHelper,
      GeneralExpensesPage generalExpensesPage,
      GeneralExpensesHelper generalExpensesHelper,
      RentalEquipmentPage rentalEquipmentPage,
      RentalEquipmentHelper rentalEquipmentHelper,
      SubContractorsHelper subContractorsHelper,
      SummaryHelper summaryHelper,
      SummaryPage summaryPage,
    ItemLibraryHelper itemLibraryHelper, TradeServiceHelper tradeServiceHelper,
      LinkAndUnlinkAnnotationPage linkAndUnlinkAnnotationPage, NavigationMenuPage navigationMenuPage,
      FavoritesListsPage NewFavoritesListsPage,
      ProjectHelper projectHelper, TakeoffOptionsPage takeoffOptionsPage,
      Spinners spinners, WaitHelper waitHelper, UserSettingsHelper userSettingsHelper,
      Takeoff.Assemblies.AssembliesHelper assembliesHelper, EstimateAssembliesHelper estimateAssembliesHelper, FavoritesHelper favoritesHelper,
      ScenarioContext scenarioContext, LeftHandNavigationPanelPage leftHandNavigationPanelPage, EstimateWBSHelper estimateWbsHelper, TypicalsHelper typicalsHelper,
      DrawingsHelper drawingsHelper, GraphicalTakeOffPage graphicalTakeoffPage)
    {
      _assembliesHelper = assembliesHelper;
      _assemblyLibraryHelper = assemblyLibraryHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _contentSearchPage = contentSearchPage;
      _estimateAssembliesHelper = estimateAssembliesHelper;
      _estimateHelper = estimateHelper;
      _estimateItemsHelper = estimateItemsHelper;
      _estimatesPage = estimatesPage;
      _itemLibraryPage = itemLibraryPage;
      _favoritesHelper = favoritesHelper;
      _favoritesListsPage = favoritesListsPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _generalExpensesPage = generalExpensesPage;
      _generalExpensesHelper = generalExpensesHelper;
      _hcuiDrawingHelper = hcuiDrawingHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _lcuiDrawingHelper = lcuiDrawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _linkAndUnlinkAnnotationPage = linkAndUnlinkAnnotationPage;
      _navigationMenuPage = navigationMenuPage;
      _newFavoritesListsPage = NewFavoritesListsPage;
      _projectHelper = projectHelper;
      _rentalEquipmentPage = rentalEquipmentPage;
      _rentalEquipmentHelper = rentalEquipmentHelper;
      _subContractorsHelper = subContractorsHelper;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;
      _takeoffOptionsPage = takeoffOptionsPage;
      _tradeServiceHelper = tradeServiceHelper;
      _userSettingsHelper = userSettingsHelper;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
      _estimateWbsHelper = estimateWbsHelper;
      _typicalsHelper = typicalsHelper;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffPage = graphicalTakeoffPage;
    }

    public void CancelTakeoffContent(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, string regionIndustry = "USElec")
    {
      CommonStepsToTakeoff(content, quantity, takeoffAssembly, regionIndustry);
      _contentSearchPage.ClickCancelButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsAfterTakeoff()
    {
      _contentSearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CommonStepsAfterTakeoffItemLibraryTradeServiceDynamic(EstimateLineItemData itemDetails)
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(itemDetails, "RevertNetPriceAndLabor", index, true, true);
      _projectHelper.DeleteAllProjects();
    }

    public void CommonStepsAfterTakeoffItemLibraryTradeService()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_initialValuesForTradeServiceItem[45], "RevertNetPriceAndLabor", index, true, true);
      _projectHelper.DeleteAllProjects();
    }

    public void CommonStepsAfterTakeoffItemLengthLibraryTradeService()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_initialValuesForTradeServiceItem[45], "RevertNetPriceAndLabor", index, true, true);
      _projectHelper.DeleteAllProjects();
    }

    public void CommonStepsAfterTakeoffTrimbleAssembly()
    {
      _itemLibraryHelper.AddCompanyValuesInTopazViewer(_initialValuesTradeServiceItemForTrimbleAssembly, "RevertNetPriceAndLabor", index, true, true);
      _projectHelper.DeleteAllProjects();
    }

    public void CommonStepsAfterTakeoffAssemblyLibrary()
    {
      _projectHelper.DeleteAllProjects();
      _navigationMenuPage.ClickAssemblyLibraryLink();
      _assemblyLibraryHelper.DeleteAllFolders();
    }

    public void CommonStepsBeforeTakeoffAssemblyLibrary()
    {
      _navigationMenuPage.ClickAssemblyLibraryLink();
      _assemblyLibraryHelper.CreateAssemblyInEstimation(_assemblyBuilderData.folderUniqueName, 0, _assemblyBuilderData.assemblyNameHCUI, _assemblyBuilderData.itemName);
    }

    public void CommonStepsTillNECANormalTakeOffWithDrawings()
    {
      SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag("Area 1", 0);
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateNECANormalEstimate();
      _takeoffOptionsPage.ClickContinueWithDrawingButton();
    }

    public void CommonStepsTillNECANormalTakeOffWithoutDrawings()
    {
      SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag("Area 1", 0);
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateNECANormalEstimate();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    public void CommonStepsTillNECADifficultTakeOffWithoutDrawings()
    {
      SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag("Area 1", 0);
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateNECADifficultEstimate();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    public void CommonStepsTillNECAVeryDifficultTakeOffWithoutDrawings()
    {
      SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag("Area 1", 0);
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateNECAVeryDifficultEstimate();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    public void CommonStepsTillMCAATakeOffWithoutDrawings()
    {
      _userSettingsHelper.UpdateMCAAToken();
      SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag("Area 1", 0);
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateMechanicalMCAAEstimate();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    public void CommonStepsTillTakeOffWithDrawings(bool NECANormal = false)
    {
      SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag("Area 1", 0);
      _estimateHelper.NavigateToAllEstimates();
      _estimatesPage.IsEstimatesPageVisible();
      if (NECANormal)
      {
        _estimateHelper.CreateNECANormalEstimate();
      }
      else
      {
        _estimateHelper.CreateEstimate();
      }
      _takeoffOptionsPage.ClickContinueWithDrawingButton();
    }

    public void CommonStepsTillTakeOffWithoutDrawings()
    {
      SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag("Area 1", 0);
      _estimateHelper.NavigateToAllEstimates();
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    public void CommonStepsTillLaborTakeOffWithoutDrawings(string estimateType)
    {
      SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag("Area 1", 0);
      _estimateHelper.NavigateToAllEstimates();
      _estimatesPage.IsEstimatesPageVisible();
      switch (estimateType)
      {
        case "MechanicalLabor1":
          _estimateHelper.CreateLaborEstimate(_createMechanicalLabor1EstimateData, true);
          break;

        case "MechanicalLabor2":
          _estimateHelper.CreateLaborEstimate(_createMechanicalLabor2EstimateData, true);
          break;

        case "MechanicalLabor3":
          _estimateHelper.CreateLaborEstimate(_createMechanicalLabor3EstimateData, true);
          break;

        case "ElectricalLabor2":
          _estimateHelper.CreateLaborEstimate(_createLabor2EstimateData);
          break;

        case "ElectricalLabor3":
          _estimateHelper.CreateLaborEstimate(_createLabor3EstimateData);
          break;
      }
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    public void CommonStepsToAddACountBasedItemLibraryItemToFavorite()
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[9] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10]);
      NavigateToFavoritesPageAndAddAnItem(naElecItem);
    }

    public void CommonStepsToAddALengthBasedItemLibraryItemToFavorite()
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[3] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10], true);
      NavigateToFavoritesPageAndAddAnItem(naElecItem_lengthBased);
    }

    public void CommonStepsToChangeTheCanvasScaleInGraphicalTakeoff()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _hcuiDrawingHelper.ClickCanvasScaleDropdownSelectScale(0, scale.oneSixteenthToOne);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToContextMenuCommit(bool standardDrawingPointCoords = true)
    {
      if (standardDrawingPointCoords)
      {
        _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(singlePointCoordsSelection, "commit");
      }
      else
      {
        _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(offsetSinglePointCoordsSelection, "commit");
      }
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToCreateAnEstimateAndTakeoffATradeServiceItemWithCompanyValues(EstimateLineItemData userValueData)
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _tradeServiceHelper.SearchForContent(userValueData.Source, userValueData.CatalogNumber);
      Takeoff(userValueData, quantity, true);
    }

    public void CommonStepsToCreateProject()
    {
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
    }

    public void CommonStepsToDrawInCanvasAndContextMenuCommit(bool standardDrawingPointCoords = true, int numberOfPoints = 2)
    {
      _waitHelper.PowerNap("large");
      if (numberOfPoints == 2)
      {
        if (standardDrawingPointCoords)
        {
          _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointCoords);
        }
        else
        {
          _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(offsetDrawingPointCoords);
        }
      }
      else
      {
        if (standardDrawingPointCoords)
        {
          _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPoint3Coords);
        }
        else
        {
          _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(offsetDrawingPoint3Coords);
        }
      }
      _waitHelper.PowerNap("large");
      CommonStepsToContextMenuCommit(standardDrawingPointCoords);
    }

    public void CommonStepsToDrawInCanvasUsingCanvasToolCountIcon(bool doneInSplit = false, bool notNedeedInSplit = true)
    {
      if (doneInSplit)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      }

      if (notNedeedInSplit) _linkAndUnlinkAnnotationPage.ClickCanvasToolCountIcon();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointCoords);
      _waitHelper.PowerNap("large");

      if (doneInSplit)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
        _contentSearchPage.ClickCommitButton();
        _spinner.WaitForTinyBlueSpinnerToBeInvisible();
        _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
        _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      }
      else
        CommonStepsToContextMenuCommit();
    }

    public void CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon(bool doneInSplit = false, bool notNedeedInSplit = true, int numberOfSegments = 1)
    {
      if (doneInSplit)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      }

      if (notNedeedInSplit) _linkAndUnlinkAnnotationPage.ClickCanvasToolLengthIcon();
      _waitHelper.PowerNap("large");

      if (numberOfSegments == 1)
      {
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointCoords);
      }
      else
      {
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPoint3Coords);
      }
      _waitHelper.PowerNap("large");

      if (doneInSplit)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
        _contentSearchPage.ClickCommitButton();
        _spinner.WaitForTinyBlueSpinnerToBeInvisible();
        _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
        _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      }
      else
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
      if (!string.IsNullOrEmpty(content.Area))
      {
        _wbsHelper.SetWBSTag(content.Area, content);
      }
    }

    public void CommonStepsToSearchForLibrariesInGraphicalTakeOff(string contentSource)
    {
      _contentSearchPage.ClickItemsTab();
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    public void CommonStepsToTakeoff(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, string regionIndustry = "USElec")
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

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
            _contentSearchPage.IsCountQuantityTextBoxEnabled();
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxEnabled();
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            break;
        }
      }
      if (!string.IsNullOrEmpty(content.Area))
      {
        _wbsHelper.SetWBSTag(content.Area, content);
      }
    }

    public void CommonStepsToCommitLengthTradeServiceItemFromTakeoffPanelInCanvas(string contentSource, string catalogNumber, bool doneInSplit = false, bool notNedeedInSplit = true, int numberOfSegments = 1)
    {
      SearchForLibraryInGraphicalTakeOff(contentSource, catalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon(doneInSplit, notNedeedInSplit, numberOfSegments);
    }

    public void CommonStepsToCommitCountOnlyAssemblyItemFromTakeoffPanelInCanvas(string contentSource, string searchString, bool doneInSplit = false, bool notNedeedInSplit = true)
    {
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(contentSource, searchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasUsingCanvasToolCountIcon(doneInSplit, notNedeedInSplit);
    }

    public void CommonStepsToCommitLengthAndCountAssemblyItemFromTakeoffPanelInCanvas(string contentSource, string searchString, bool doneInSplit = false, bool notNedeedInSplit = true)
    {
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(contentSource, searchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon(doneInSplit, notNedeedInSplit);
    }

    public void CommonStepsToCommitLengthBasedTradeServiceItemFromFavoritesTakeoffPanelInCanvas(string contentSource, string searchString, bool doneInSplit = false, bool notNedeedInSplit = true)
    {
      _favoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon(doneInSplit, notNedeedInSplit);
    }

    public void CommonStepsToTakeoffACountBasedCustomItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _countBasedCustomItem);
    }

    public void CommonStepsToTakeoffACountBasedCustomItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateEstimateItemUsingCoordinatesInTheCanvas(_countBasedCustomItem, drawingPointCoords);
      CommonStepsToContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInFullscreen()
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[9] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10]);
      NavigateToFavoritesPageAndAddAnItem(naElecItem);
      CommonStepsTillTakeOffWithoutDrawings();
      _favoritesHelper.SearchForFavorites();
      Takeoff(naElecItem, quantity);
    }

    public void CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInGraphical()
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[9] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10]);
      NavigateToFavoritesPageAndAddAnItem(naElecItem);
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _favoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthAndCountBasedAssemblyFromFavoritesInGraphical()
    {
      NavigateToFavoritesPageAndAddItem(_lengthAndCountBasedAssembly, true);
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _favoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthAndCountBasedAssemblyFromFavoritesInFullscreen()
    {
      NavigateToFavoritesPageAndAddItem(_lengthAndCountBasedAssembly, true);
      CommonStepsTillTakeOffWithoutDrawings();
      _favoritesHelper.SearchForFavorites();
      Takeoff(_lengthAndCountBasedAssembly, quantity, true);
    }

    public void CommonStepsToTakeoffACountBasedItemLibraryItemInFullscreen()
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[2] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10]);
      CommonStepsTillTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(naElecItem.Source);
      _itemLibraryHelper.TakeoffItem(naElecItem, quantity);
      CommonStepsAfterTakeoff();
    }

    public void CommonStepsToTakeoffACountBasedItemLibraryItemInGraphical(bool necessaryToMultiDuplicate = false)
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[2] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10]);
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      if (necessaryToMultiDuplicate) _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(0, wbsAreaTag);
      SearchForLibraryInGraphicalTakeOff(naElecItem.Source, naElecItem.CatalogNumber);
      if (necessaryToMultiDuplicate) TakeoffGraphicalWithWBS(areaSetup, true);
      else TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInFullscreen(bool itemWithCompanyPrice = false, bool NECANormal = false)
    {
      if (itemWithCompanyPrice)
      {
        NavigateToFavoritesPageAndAddItem(_countBasedTradeServiceFavoriteItemWithCompanyPriceOrLabor);
      }
      else
      {
        NavigateToFavoritesPageAndAddItem(_countBasedTradeServiceFavoriteItem);
      }
      _favoritesHelper.WaitForAllThreeSpinnersToBeInvisible();
      if (NECANormal)
      {
        CommonStepsTillNECANormalTakeOffWithoutDrawings();
      }
      else
      {
        CommonStepsTillTakeOffWithoutDrawings();
      }
      _favoritesHelper.SearchForFavorites();
      if (itemWithCompanyPrice)
      {
        Takeoff(_countBasedTradeServiceFavoriteItemWithCompanyPriceOrLabor, quantity);
      }
      else
      {
        Takeoff(_countBasedTradeServiceFavoriteItem, quantity);
      }
    }

    public void CommonStepsToTakeoffATrimbleRecommendedListInFullscreen(EstimateLineItemData content)
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _favoritesHelper.SearchForFavorites(listIndex);
      _favoritesHelper.DrilldownSearch();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      if (_contentSearchPage.IsLengthQuantityTextBoxEnabled())
      {
        _contentSearchPage.EnterDataInLengthTextbox(quantity);
      }
      else
      {
        _contentSearchPage.EnterDataInCountTextbox(quantity);
      }
      if (!string.IsNullOrEmpty(content.Area))
      {
        _wbsHelper.SetWBSTag(content.Area, content);
      }
      _contentSearchPage.ClickCommitButton();
    }

    public void CommonStepsToTakeoffATrimbleRecommendedListInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _favoritesHelper.SearchForFavoritesInGraphical(listIndex);
      _favoritesHelper.DrilldownSearch();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    //this method can be replaced with CommonStepsToTakeoffALengthOrCountBasedTradeServiceItemInGraphical(),
    //and pass itemType instead of _countBasedTradeServiceFavoriteItem
    public void CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInGraphical()
    {
      NavigateToFavoritesPageAndAddItem(_countBasedTradeServiceFavoriteItem);
      _favoritesHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _favoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToOnlyCreateAFavoriteItemAndAddDrawingInAnEstimate(EstimateLineItemData content)
    {
      NavigateToFavoritesPageAndAddItem(content);
      _favoritesHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen(string source, string catalogNumber, EstimateLineItemData content, bool notNecessaryForCopyEstimate = true)
    {
      if (notNecessaryForCopyEstimate)
        CommonStepsTillTakeOffWithoutDrawings();
      _tradeServiceHelper.SearchForContent(source, catalogNumber);
      Takeoff(content, quantity, true);
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyInFullscreen(bool notNecessaryToMultiDuplicate = true)
    {
      if (notNecessaryToMultiDuplicate)
        CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      Takeoff(_countBasedAssembly, quantity, true);
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyInFullscreenWithCompanyNetPrice(bool notNeededWithNeca = true)
    {
      if (notNeededWithNeca) CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.SearchForAssembly(_countBasedAssemblyCompanyNetprice.Source, _countBasedAssemblyCompanyNetprice.SearchString);
      _waitHelper.PowerNap("large");
      Takeoff(_countBasedAssemblyCompanyNetprice, quantityAssembly, true);
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyInFullscreenWithLabor(bool notNeededWithNeca = true)
    {
      if (notNeededWithNeca) CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.SearchForAssembly(_countBasedTrimbleAssembly.Source, _countBasedTrimbleAssembly.SearchString);
      Takeoff(_countBasedTrimbleAssembly, quantityAssembly, true);
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyInGraphical(string contentSource, string searchString, bool necessaryToMultiDuplicate = false, bool notNecessaryToMultiDuplicate = true)
    {
      if (notNecessaryToMultiDuplicate)
      {
        CommonStepsTillTakeOffWithDrawings();
        CommonStepsToUploadASinglePageDrawingAndSetScale();
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      }
      if (necessaryToMultiDuplicate) _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(1, wbsPhaseTag);
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(contentSource, searchString);
      if (necessaryToMultiDuplicate) TakeoffGraphicalWithWBS(phaseSetup, false, true);
      else _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyInGraphicalWithDiscountMultipliers()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyDiscountMultiplier.Source, _countBasedAssemblyDiscountMultiplier.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_countBasedAssembly, quantity, true);
      CommonStepsAfterTakeoff();
      CommonStepsToDrawInCanvasUsingCanvasToolCountIcon();
    }

    public void CommonStepsToTakeoffALengthAndCountAssemblyInFullscreen(bool notNecessaryToMultiDuplicate = true, bool filter = false)
    {
      if (filter)
      {
        SelectMenuFromMyContent("Work Breakdown");
        _estimateWbsHelper.AddWBSTag("Area 2", 0);
      }
      if (notNecessaryToMultiDuplicate)
        CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      Takeoff(_lengthAndCountBasedAssembly, quantity, true);
    }

    public void CommonStepsToTakeoffALengthAndCountAssemblyInGraphical(bool notNecessaryToMultiDuplicate = true)
    {
      if (notNecessaryToMultiDuplicate)
      {
        CommonStepsTillTakeOffWithDrawings();
        CommonStepsToUploadASinglePageDrawingAndSetScale();
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      }
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthAndCountAssemblyInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_lengthAndCountBasedAssembly, quantity, true);
      CommonStepsAfterTakeoff();
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon();
    }

    public void CommonStepsToTakeoffALengthBasedCustomItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _lengthBasedCustomItem);
    }

    public void CommonStepsToTakeoffALengthBasedCustomItemInGraphical(bool notNecessaryForCopyEstimate = true)
    {
      if (notNecessaryForCopyEstimate)
      {
        CommonStepsTillTakeOffWithDrawings();
        CommonStepsToUploadASinglePageDrawingAndSetScale();
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      }
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateEstimateItemUsingCoordinatesInTheCanvas(_lengthBasedCustomItem, drawingPointCoords);
      CommonStepsToContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInFullscreen()
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { naElecItem_lengthBased };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10], true);
      NavigateToFavoritesPageAndAddAnItem(naElecItem_lengthBased);
      CommonStepsTillTakeOffWithoutDrawings();
      _favoritesHelper.SearchForFavorites();
      Takeoff(naElecItem_lengthBased, quantity);
    }

    public void CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphical()
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { naElecItem_lengthBased };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10], true);
      NavigateToFavoritesPageAndAddAnItem(naElecItem_lengthBased);
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _favoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedItemLibraryItemInFullscreen()
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { naElecItem_lengthBased };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10], true);
      CommonStepsTillTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(naElecItem_lengthBased.Source);
      _itemLibraryHelper.TakeoffItem(naElecItem_lengthBased, quantity);
      CommonStepsAfterTakeoff();
    }

    public void CommonStepsToTakeoffALengthBasedItemLibraryItemInGraphical(bool necessaryToMultiDuplicate = false)
    {
      CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { naElecItem_lengthBased };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10], true);
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      if (necessaryToMultiDuplicate) _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(0, wbsAreaTag);
      SearchForLibraryInGraphicalTakeOff(naElecItem_lengthBased.Source, naElecItem_lengthBased.CatalogNumber);
      if (necessaryToMultiDuplicate) TakeoffGraphicalWithWBS(areaSetup, true);
      else TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInFullscreen()
    {
      NavigateToFavoritesPageAndAddItem(_lengthBasedTradeServiceFavoriteItem);
      _favoritesHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithoutDrawings();
      _favoritesHelper.SearchForFavorites();
      Takeoff(_lengthBasedTradeServiceFavoriteItem, quantity);
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInGraphical()
    {
      NavigateToFavoritesPageAndAddItem(_lengthBasedTradeServiceFavoriteItem);
      _favoritesHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _favoritesHelper.SearchForFavoritesInGraphical();
      TakeOffMyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthOrCountBasedTradeServiceItemInGraphical(EstimateLineItemData itemType, bool isNewFavorites = false, bool drawAnnotationForLinkInSplit = false, bool NECANormal = false)
    {
      NavigateToFavoritesPageAndAddItem(itemType);
      CommonStepsTillTakeOffWithDrawings(NECANormal);
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();

      if (isNewFavorites)
      {
        _favoritesHelper.SearchForFavoritesInGraphical();
      }
      else
      {
        _favoritesHelper.SearchForFavoritesInGraphical();
      }

      TakeOffMyContentInGraphicalTakeOff();

      if (drawAnnotationForLinkInSplit)
      {
        CommonStepsToEnterDataInTakeoffPanel(itemType, quantity, false);
        CommonStepsAfterTakeoff();
      }
      else
        CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _tradeServiceHelper.SearchForContent(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      Takeoff(_lengthBasedTradeService, quantity, true);
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_lengthBasedTradeService, quantity, true);
      CommonStepsAfterTakeoff();
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon();
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_countBasedTradeServiceContent, quantity, false);
      CommonStepsAfterTakeoff();
      CommonStepsToDrawInCanvasUsingCanvasToolCountIcon();
    }

    public void CommonStepsToTakeoffALengthBasedEstimateItemInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      TakeoffEstimateItemInGraphicalTakeoff(_lengthBasedCustomItem);
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon();
    }

    public void CommonStepsToTakeoffACountBasedEstimateItemInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      TakeoffEstimateItemInGraphicalTakeoff(_countBasedCustomItem);
      CommonStepsToDrawInCanvasUsingCanvasToolCountIcon();
    }

    public void CommonStepsToTakeoffALengthOnlyAssemblyItemAfterAddingFavoriteItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _assembliesHelper.CommonStepsToSearchForAssemblies(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      _estimateAssembliesHelper.AddFavoriteToEstimateAssemblies();
      _estimateAssembliesHelper.MakeEstimateAssembliesDescriptionUnique();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthOnlyAssemblyItemInFullscreen(bool notNecessaryToMultiDuplicate = true)
    {
      if (notNecessaryToMultiDuplicate)
        CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      Takeoff(_lengthBasedAssembly, quantity, true);
    }

    public void CommonStepsToTakeoffALengthOnlyAssemblyItemInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthOnlyAssemblyItemInGraphicalWithoutAnnotations()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToEnterDataInTakeoffPanel(_lengthBasedAssembly, quantity, true);
      CommonStepsAfterTakeoff();
      CommonStepsToDrawInCanvasUsingCanvasToolLengthIcon();
    }

    public void CommonStepsToTakeoffAMultipleCustomItemsInFullscreen()
    {
      var _customItems = new List<EstimateLineItemData>() { customItemDataList[10], customItemDataList[9], customItemDataList[1] };
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickEstimateItemsLink();
      for (int i = 0; i < _customItems.Count; i++)
      {
        _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _customItems[i]);
      }
    }

    public void CommonStepsToTakeoffAMultipleCustomItemsInGraphical()
    {
      var _customItems = new List<EstimateLineItemData>() { customItemDataList[10], customItemDataList[9], customItemDataList[1] };
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickEstimateItemsLink();
      for (int i = 0; i < _customItems.Count; i++)
      {
        _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _customItems[i]);
      }
    }

    public void CommonStepsToTakeoffCountOnlyAssemblyItemsWithMultipleDrawingsAndNoDrawingInGraphical()
    {
      CommonStepsTillTakeOffWithDrawings();

      CommonStepsToUploadASinglePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();

      _leftHandNavigationPanelPage.ClickDrawingsLink();

      CommonStepsToUploadAMultiPageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
      _auditTrailPage.ClickAuditTrailLink();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();

      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(0);
      _contentSearchPage.ClickAssembliesLink();
      _assembliesHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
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

    public void CommonStepsToUploadMultipleDrawingsAndSetScale()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadASinglePageDrawingAndSetScale();
      CommonStepsToUploadAMultiPageDrawingAndSetScale();
    }

    public void CommonStepsToTakeoffTwoTradeserviceitemsInGraphical()
    {
      CommonStepsToTakeoffACountBasedTradeServiceItemInGraphical();
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(tradeserviceItemDataList[41].CatalogNumber);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToUploadASinglePageDrawingAndSetScale()
    {
      _lcuiDrawingHelper.UploadAnyDrawing(canvasDrawing.singlePageDrawing, FileExtension.Png);
      _lcuiDrawingHelper.WaitForDrawingToBeUploaded(canvasDrawing.singlePageDrawing);
      _hcuiDrawingHelper.ClickScaleDropdownSelectScale(0, scale.oneEighthToOne);
    }

    public void NavigateToFavoritesPageAndAddItem(EstimateLineItemData searchItem, bool assemblyItem = false)
    {
      if (_favoritesListsPage.IsMyContentMenuIsCollapsed())
      {
        _favoritesListsPage.ClickMenuMyContent();
      }
      _navigationMenuPage.WaitForFavoritesListsMenuToBeVisible();
      _navigationMenuPage.ClickFavoritesListsMenu();
      _favoritesHelper.CommonMethodToCreateFavoriteList(toastMessageDataList[4], favoriteListName, toastMessageDataList[3]);
      _favoritesHelper.AddItemsToAFavoritesList(searchItem, toastMessageDataList[5], assemblyItem);
    }

    public void NavigateToFavoritesPageAndAddAnItem(EstimateLineItemData searchItem, bool addMoreItems = false)
    {
      if (_favoritesListsPage.IsMyContentMenuIsCollapsed())
      {
        _favoritesListsPage.ClickMenuMyContent();
      }
      _navigationMenuPage.WaitForFavoritesListsMenuToBeVisible();
      _navigationMenuPage.ClickFavoritesListsMenu();
      _favoritesHelper.CommonMethodToCreateFavoriteList(toastMessageDataList[4], favoriteListName, toastMessageDataList[3]);
      _favoritesHelper.AddItemToFavoritesFromItemLibrary(searchItem, toastMessageDataList[5], addMoreItems);
    }

    public void SearchForLibraryInGraphicalTakeOff(string contentSource, string catalogNumber)
    {
      CommonStepsToSearchForLibrariesInGraphicalTakeOff(contentSource);
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SelectMenuFromMyContent(string menu)
    {
      if (_newFavoritesListsPage.IsMyContentMenuCollapsed())
      {
        _newFavoritesListsPage.ClickMyContentMenu();
      }

      Dictionary<string, Action> menuActions = new Dictionary<string, Action>
    {
        { "Item Library", () =>
            {
                _navigationMenuPage.WaitForNewItemLibraryMenuToBeVisible();
                _navigationMenuPage.ClickNewItemLibraryMenu();
                _itemLibraryPage.ClickCustomLibraryTab();
            }
        },
        { "Item Library-Trade Service", () =>
            {
                _navigationMenuPage.WaitForNewItemLibraryMenuToBeVisible();
                _waitHelper.PowerNap("large");
                _navigationMenuPage.ClickNewItemLibraryMenu();
            }
        },
        { "Favorites Lists", () =>
            {
                _navigationMenuPage.WaitForFavoritesListsMenuToBeVisible();
                _navigationMenuPage.ClickFavoritesListsMenu();
            }
        },
        { "Assembly Library", () =>
            {
                _navigationMenuPage.WaitForAssemblyLibraryMenuToBeVisible();
                _waitHelper.PowerNap("large");
                _navigationMenuPage.ClickAssemblyLibraryMenu();
            }
        },
        { "Work Breakdown", () =>
            {
                _navigationMenuPage.WaitForWorkBreakdownMenuToBeVisible();
                _navigationMenuPage.ClickWorkBreakdownMenu();
            }
        }
    };

      if (menuActions.ContainsKey(menu))
      {
        menuActions[menu]();
      }
      else
      {
        throw new ArgumentException("Invalid menu option");
      }
    }

    public void Takeoff(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, string regionIndustry = "USElec")
    {
      CommonStepsToTakeoff(content, quantity, takeoffAssembly, regionIndustry);
      CommonStepsAfterTakeoff();
    }

    public void CommonStepsAfterEditingAssemblyAfterTakeoff()
    {
      _estimateAssembliesHelper.MakeEstimateAssembliesDescriptionUnique();
      _contentSearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToCreateList(string menu)
    {
      SelectMenuFromMyContent(menu);
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _favoritesHelper.CreateList(firstFavoriteListName, toastMessageDataList[3]);
    }

    public void TakeoffEstimateItemInGraphicalTakeoff(EstimateLineItemData itemType)
    {
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, itemType);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void TakeOffLibraryContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalLibrary();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void TakeOffItemLibraryContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalItemLibrary();
      _contentSearchPage.ClickTakeoffButton();
    }

    public void TakeOffMyContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowMyContent();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void TakeoffGraphicalWithWBS(EstimateLineItemData content, bool searchMyContent = false, bool searchAssembly = false)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      if (searchMyContent) _contentSearchPage.ClickFirstDataRowMyContent();
      if (searchAssembly) _contentSearchPage.ClickFirstDataRowForGraphicalAssembly();
      _contentSearchPage.ClickTakeoffButton();
      if (!string.IsNullOrEmpty(content.Area))
        _wbsHelper.SetWBSTag(content.Area, content);
      else if (!string.IsNullOrEmpty(content.Phase))
        _wbsHelper.SetWBSTag(content.Phase, content);
    }

    public void CommonStepsToNavigateToCloseout()
    {
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate();
      _navigationMenuPage.ClickCloseoutLink();
    }

    public void CommonStepsToTakeoffCustomItemAndNavigateToCloseout()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _countBasedCustomItem);
      _navigationMenuPage.ClickCloseoutLink();
    }

    public void CommonStepsToTakeoffCustomItemAndAddGeneralExpenseAndNavigateToFinalPricing()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _countBasedCustomItem);
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickGeneralExpensesLink();
      _generalExpensesPage.IsAddGeneralExpensesButtonVisible();
      _generalExpensesPage.ClickAddGeneralExpensesButton();
      _generalExpensesHelper.AddANewGeneralExpenses(closeoutDataList[0]);
      _waitHelper.PowerNap("small");
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
    }

    public void CommonStepsToTakeoffCustomItemAndAddRentalEquipmentAndNavigateToFinalPricing()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _countBasedCustomItem);
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickRentalEquipmentLink();
      _rentalEquipmentPage.IsAddRentalEquipmentButtonVisible();
      _rentalEquipmentPage.ClickAddRentalEquipmentButton();
      _rentalEquipmentHelper.AddANewRentalEquipment(rentalEquipmentDataList[0]);
      _waitHelper.PowerNap("small");
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
    }

    public void CommonStepsToTakeoffCustomItemAndAddSubcontractorsAndNavigateToFinalPricing()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _countBasedCustomItem);
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickSubContractorsLink();
      _subContractorsHelper.AddSubContractorsGroup(subcontractorDataList[0]);
      _subContractorsHelper.AddQuote(subcontractorDataList[0]);
      _subContractorsHelper.EnterAndUseQuoteValues(subcontractorDataList[0]);
      _waitHelper.PowerNap("small");
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
    }

    public string GenerateRandomValue()
    {
      Random random = new Random();
      const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrsqtuvwxyz";
      int length = 6;
      return new string(Enumerable.Repeat(chars, length)
        .Select(s => s[random.Next(s.Length)]).ToArray());
    }

    public void CommonStepsToCreateCompanyWBSProjectAndEstimate()
    {
      SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag("Area 1", 0);
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate();
    }

    public void CommonStepsToNavigateToEstimateWBS()
    {
      _projectHelper.CreateProject("ProjectTest", null, true);
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate();
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
    }

    public void CommonStepsToCreateEstimateAndTakeoffCustomItemsInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, customItemDataList[1]);
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, customItemDataList[0]);
    }

    public void CommonStepsToCreateEstimateWithCustomAndLibraryItems()
    {
      CommonStepsToCreateEstimateAndTakeoffCustomItemsInFullscreen();
      _tradeServiceHelper.SearchForContent(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      Takeoff(_countBasedTradeServiceContent, quantity, true);
    }

    public void CommonStepsToCreateEstimateWithCountOnlyLengthOnlyAssemblyInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      Takeoff(_countBasedAssembly, quantity, true);
      _assembliesHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      Takeoff(_lengthBasedAssembly, quantity, true);
    }

    public void CommonStepsToCreateEstimateWithCountOnlyLnCAssemblyInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      Takeoff(_countBasedAssembly, quantity, true);
      _assembliesHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      Takeoff(_lengthAndCountBasedAssembly, quantity, true);
    }

    public void CommonStepsToCreateEstimateWithLengthOnlyLnCAssemblyInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      Takeoff(_lengthBasedAssembly, quantity, true);
      _assembliesHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      Takeoff(_lengthAndCountBasedAssembly, quantity, true);
    }

    public void CommonStepsToCreateEstimateWithAssemblyItemsInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      Takeoff(_lengthAndCountBasedAssembly, quantity, true);
      _assembliesHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      Takeoff(_lengthBasedAssembly, quantity, true);
      _assembliesHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      Takeoff(_countBasedAssembly, quantity, true);
    }

    public void CommonStepsToCreateLibraryItems()
    {
      _tradeServiceHelper.SearchForContent(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      Takeoff(_countBasedTradeServiceContent, quantity, true);
      _tradeServiceHelper.SearchForContent(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      Takeoff(_lengthBasedTradeService, quantity, true);
    }

    public void CommonStepsToCreateEstimateAndTakeoffLibraryItemsInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      CommonStepsToCreateLibraryItems();
    }

    public void CommonStepsToTakeoffLengthOnlyAssemblyWithMultipleDrawingsInGraphical(bool necessaryToMultiDuplicate = false, bool notNecessaryToMultiDuplicate = true, bool necessaryToFilterToMultiDuplicate = false)
    {
      if (notNecessaryToMultiDuplicate)
      {
        CommonStepsTillTakeOffWithDrawings();
        CommonStepsToUploadASinglePageDrawingAndSetScale();
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        CommonStepsToUploadAMultiPageDrawingAndSetScale();
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      }
      if (necessaryToMultiDuplicate) _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(1, wbsPhaseTag);
      if (necessaryToFilterToMultiDuplicate) _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(1, wbsAreaTag);
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      if (necessaryToMultiDuplicate) TakeoffGraphicalWithWBS(phaseSetup, false, true);
      else _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
    }

    public void CommonStepsToUploadMultiplePageDrawingAndSetScale()
    {
      int scale = 26;
      _drawingsHelper.UploadDrawingsAndWaitToBeUploaded(new List<(string fileName, FileExtension fileExtension)> {
        (multiPageDrawings.multiPageDrawing1, FileExtension.Png),
        (multiPageDrawings.multiPageDrawing2, FileExtension.Png),
        (multiPageDrawings.multiPageDrawing3, FileExtension.Png),
        (multiPageDrawings.multiPageDrawing4, FileExtension.Png)
      });
      _drawingsHelper.SetSingleScaleMultipleDrawings(scale);
    }

    public void CommonStepsToCreateGraphicalEstimateAndAddMultiPageDrawings()
    {
      CommonStepsTillTakeOffWithDrawings();
      CommonStepsToUploadMultiplePageDrawingAndSetScale();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    }

    public void CommonStepsToDrawInCanvasWithBendsAndContextMenuCommit()
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointCoordsForBends);
      CommonStepsToContextMenuCommit(true);
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemWithBendsInGraphical(string source, string catalogNumber)
    {
      SearchForLibraryInGraphicalTakeOff(source, catalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      _contentSearchPage.ClickAutomaticFittingsGenerateButton();
      CommonStepsToDrawInCanvasWithBendsAndContextMenuCommit();
    }

    public void CommonStepsToCreateGraphicalEstimateAndTakeoffItemsWithBendsInMultiPageDrawings()
    {
      CommonStepsToCreateGraphicalEstimateAndAddMultiPageDrawings();
      _graphicalTakeoffPage.MoveSplitGutterIcon();
      CommonStepsToTakeoffALengthBasedTradeServiceItemWithBendsInGraphical(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      _contentSearchPage.ClickAuditTrailLink();
      _graphicalTakeoffPage.SelectDrawings("MultiPageDrawing2");
      _graphicalTakeoffPage.MoveSplitGutterIconDown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffPage.MoveSplitGutterIcon();
      CommonStepsToTakeoffALengthBasedTradeServiceItemWithBendsInGraphical(_lengthBasedTradeService1.Source, _lengthBasedTradeService1.CatalogNumber);
      _contentSearchPage.ClickAuditTrailLink();
      _graphicalTakeoffPage.SelectDrawings("MultiPageDrawing3");
      _graphicalTakeoffPage.MoveSplitGutterIconDown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffPage.MoveSplitGutterIcon();
      CommonStepsToTakeoffALengthBasedTradeServiceItemWithBendsInGraphical(_lengthBasedTradeService2.Source, _lengthBasedTradeService2.CatalogNumber);
    }

    public void CommonStepsToCreateGraphicalEstimateAndTakeoffMultipleItemsInMultiPageDrawings()
    {
      CommonStepsToCreateGraphicalEstimateAndAddMultiPageDrawings();
      _graphicalTakeoffPage.MoveSplitGutterIcon();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
      _contentSearchPage.ClickAuditTrailLink();
      _graphicalTakeoffPage.SelectDrawings("MultiPageDrawing2");
      SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
      _contentSearchPage.ClickAuditTrailLink();
      _graphicalTakeoffPage.SelectDrawings("MultiPageDrawing3");
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasAndContextMenuCommit();
      _contentSearchPage.ClickAuditTrailLink();
      _graphicalTakeoffPage.SelectDrawings("MultiPageDrawing4");
      CommonStepsToTakeoffALengthBasedTradeServiceItemWithBendsInGraphical(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
    }

    public void CommonStepsToTakeoffATradeServiceItemInGraphical(EstimateLineItemData searchItem, bool reTakeOff = false, bool NECANormal = false)
    {
      if (reTakeOff)
      {
        _estimateHelper.NavigateToAllEstimates();
        _estimateHelper.OpenEstimate();
      }
      else
      {
        CommonStepsTillTakeOffWithDrawings(NECANormal);
        CommonStepsToUploadASinglePageDrawingAndSetScale();
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      }
      SearchForLibraryInGraphicalTakeOff(searchItem.Source, searchItem.CatalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas();
    }

    public void CommonStepsToTakeoffACountBasedCustomItem()
    {
      _auditTrailPage.ClickEstimateItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, customItemDataList[1]);
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, customItemDataList[0]);
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemWithBendsInSplitWindow(string source, string catalogNumber)
    {
      SearchForLibraryInGraphicalTakeOff(source, catalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      _contentSearchPage.ClickAutomaticFittingsGenerateButton();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      CommonStepsToDrawInCanvasWithBendsAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemInSplitWindow(string source, string catalogNumber)
    {
      SearchForLibraryInGraphicalTakeOff(source, catalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      CommonStepsToDrawInCanvasWithBendsAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemWithBends(string source, string catalogNumber)
    {
      SearchForLibraryInGraphicalTakeOff(source, catalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      _contentSearchPage.ClickAutomaticFittingsGenerateButton();
      CommonStepsToDrawInCanvasWithBendsAndContextMenuCommit();
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItem(string source, string catalogNumber)
    {
      SearchForLibraryInGraphicalTakeOff(source, catalogNumber);
      TakeOffLibraryContentInGraphicalTakeOff();
      CommonStepsToDrawInCanvasWithBendsAndContextMenuCommit();
    }
  }
}
