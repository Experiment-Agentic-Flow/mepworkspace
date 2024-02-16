using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.NewFavoritesLists;
using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.GraphicalTakeOffSteps
{
  [Binding]
  public class GraphicalTakeoff_Favorites_Steps
  {
    private static List<NewFavoritesDataModel> favoritesData = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"));
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private NewFavoritesListsHelper _newFavoritesListsHelper;
    private NewFavoritesListsPage _newFavoritesPage;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<EstimateLineItemData> customAssemblyData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/CustomAssembly.json"));
    private List<EstimateLineItemData> estimateLineItems = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"));
    private List<NewFavoritesDataModel> favoritesListsData = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"));
    private string firstFavoriteListName = favoritesData[0].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private List<EstimateLineItemData> graphicalContentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"));
    private List<EstimateLineItemData> itemLibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ItemLibrary.json"));
    private List<EstimateLineItemData> itemLibraryList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private string secondFavoriteListName = favoritesData[2].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string editedFavoriteListName = favoritesData[4].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public GraphicalTakeoff_Favorites_Steps(
       CommonHelper commonHelper, NewFavoritesListsPage newFavoritesPage,
      NewFavoritesListsHelper newFavoritesListsHelper,
      ScenarioContext scenarioContext, Spinners spinner, AssertHelper assertHelper
      )
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _newFavoritesListsHelper = newFavoritesListsHelper;
      _newFavoritesPage = newFavoritesPage;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinner;
    }

    [When(@"the estimator takeoff a Count based Item Library item from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffACountBasedItemLibraryItemFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInGraphical();
    }

    [When(@"the estimator takeoff after adding a count based Favorites item to a Length only assembly")]
    public void WhenTheEstimatorChooseToGraphicalTakeOffALengthOnlyAssemblyAndACountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemAfterAddingFavoriteItemInGraphical();
    }

    [When(@"the estimator takeoff a Length based Item Library item from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphical();
    }
  }
}
