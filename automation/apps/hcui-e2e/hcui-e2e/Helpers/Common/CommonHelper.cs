using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Helpers.FavoritesLists;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Helpers.Takeoff;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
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
    public string createEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string estimateId = "estimateId" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private AuditTrailPage _auditTrailPage;
    private ContentSearchHelper _contentSearchHelper;
    private Content.Content _countBasedAssembly = JsonConvert.DeserializeObject<List<Content.Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private Content.Content _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<Content.Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private SearchItem _countBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[6];
    private CustomItemHelper.CustomItemHelper _customItemHelper;
    private EstimateHelper _estimateHelper;
    private EstimateHelper _estimateSetUp;
    private EstimatesPage _estimatesPage;
    private string _favoritesListName = "TestFirstListName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private FavoritesListsHelper _favoritesListsHelper;
    private ItemHelper _itemHelper;
    private ItemLibrary.ItemLibrary _itemLibrary = JsonConvert.DeserializeObject<List<ItemLibrary.ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];
    private ItemLibraryHelper _itemLibraryHelper;
    private Content.Content _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<Content.Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private Content.Content _lengthBasedAssembly = JsonConvert.DeserializeObject<List<Content.Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private EstimateLineItemData _lengthBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private Content.Content _lengthBasedTradeService = JsonConvert.DeserializeObject<List<Content.Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private SearchItem _lengthBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[10];
    private ProjectHelper _projectHelper;
    private string _scenarioRegionIndustry;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private ItemLibrary.ItemLibrary naElecItem = JsonConvert.DeserializeObject<List<ItemLibrary.ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private ItemLibrary.ItemLibrary naElecItem_lengthBased = JsonConvert.DeserializeObject<List<ItemLibrary.ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private string quantity = "  10  ";
    public CommonHelper(AuditTrailPage auditTrailPage, CustomItemHelper.CustomItemHelper customItemHelper,
      ContentSearchHelper contentSearchHelper, ItemLibraryHelper itemLibraryHelper,
      EstimateHelper estimateHelper, EstimatesPage estimatesPage,
      ItemHelper itemHelper, FavoritesListsHelper favoritesListsHelper, ScenarioContext scenarioContext,
      ProjectHelper projectHelper, TakeoffOptionsPage takeoffOptionsPage)
    {
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _customItemHelper = customItemHelper;
      _estimateHelper = estimateHelper;
      _estimateSetUp = estimateHelper;
      _estimatesPage = estimatesPage;
      _favoritesListsHelper = favoritesListsHelper;
      _itemHelper = itemHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _takeoffOptionsPage = takeoffOptionsPage;
    }

    public void CommonStepsTillTakeOffWithDrawings()
    {
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"],
      _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
      _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
      _takeoffOptionsPage.ClickContinueWithDrawingButton();
    }

    public void CommonStepsTillTakeOffWithoutDrawings()
    {
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"],
      _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
      _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }
    public void CommonStepsToTakeoffACountBasedCustomItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _countBasedCustomItem);
    }

    public void CommonStepsToTakeoffACountBasedItemLibraryItemInFullscreen()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem);
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForItemLibrary(naElecItem.Source);
      _itemHelper.TakeoffItem(naElecItem, quantity);
      _contentSearchHelper.CommonStepsAfterTakeoffAssembly();
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInFullscreen()
    {
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemsToAFavoritesList(_scenarioRegionIndustry, _countBasedTradeServiceFavoriteItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForFavorites();
      _contentSearchHelper.TakeoffContent(quantity);
    }

    public void CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForContent(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeoffContent(_countBasedTradeServiceContent, quantity, true);
    }

    public void CommonStepsToTakeoffACountOnlyAssemblyItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _contentSearchHelper.TakeoffContent(_countBasedAssembly, quantity, true);
    }

    public void CommonStepsToTakeoffALengthAndCountAssemblyItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      _contentSearchHelper.TakeoffContent(_lengthAndCountBasedAssembly, quantity, true);
    }

    public void CommonStepsToTakeoffALengthBasedCustomItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _lengthBasedCustomItem);
    }
    public void CommonStepsToTakeoffALengthBasedItemLibraryItemInFullscreen()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem_lengthBased, true);
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForItemLibrary(naElecItem_lengthBased.Source);
      _itemHelper.TakeoffItem(naElecItem_lengthBased, quantity);
      _contentSearchHelper.CommonStepsAfterTakeoffAssembly();
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInFullscreen()
    {
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemsToAFavoritesList(_scenarioRegionIndustry, _lengthBasedTradeServiceFavoriteItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForFavorites();
      _contentSearchHelper.TakeoffContent(quantity);
    }

    public void CommonStepsToTakeoffALengthBasedTradeServiceItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForContent(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      _contentSearchHelper.TakeoffContent(_lengthBasedTradeService, quantity, true);
    }
    public void CommonStepsToTakeoffALengthOnlyAssemblyItemInFullscreen()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _contentSearchHelper.TakeoffContent(_lengthBasedAssembly, quantity, true);
    }
  }
}
