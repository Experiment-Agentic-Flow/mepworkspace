using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.FavoritesLists;
using hcui_e2e.Helpers.NewFavoritesLists;
using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NewFavoritesLists
{
  [Binding]
  public class NewFavoritesListsSteps
  {
    private List<NewFavoritesDataModel> favoritesListsData = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private NewFavoritesListsHelper _newFavoritesListsHelper;
    private static NewFavoritesDataModel favoritesName = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"))[0];
    private string _scenarioRegionIndustry;
    private string favoriteListName = favoritesName.FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private List<EstimateLineItemData> itemList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"));
    private CommonHelper _commonHelper;

    public NewFavoritesListsSteps(
      NewFavoritesListsHelper newFavoritesListsHelper,
      ScenarioContext scenarioContext, CommonHelper commonHelper
      )
    {
      _commonHelper = commonHelper;
      _newFavoritesListsHelper = newFavoritesListsHelper;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Then(@"all the new favorites lists are deleted")]
    public void ThenAllTheNewFavoritesListsAreDeleted()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListDeleted(favoritesListsData[1]));
    }

    [Then(@"the new favorites list is created")]
    public void ThenTheNewFavoritesListIsCreated()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, favoriteListName));
    }

    [When(@"the estimator creates a new favorites list")]
    public void WhenTheEstimatorCreatesANewFavoritesList()
    {
      _newFavoritesListsHelper.DeleteAllFavoritesLists(_scenarioRegionIndustry, toastMessageDataList[4]);
      _newFavoritesListsHelper.CreateFavoritesList(favoriteListName, toastMessageDataList[3]);
    }

    [When(@"the estimator deletes all new favorites lists")]
    public void WhenTheEstimatorDeletesAllNewFavoritesLists()
    {
      _newFavoritesListsHelper.DeleteAllFavoritesLists(_scenarioRegionIndustry, toastMessageDataList[4]);
    }

    [When(@"the estimator adds a count based item to the new Favorites List")]
    public void WhenTheEstimatorAddsItemsToTheNewFavoritesList()
    {
      _newFavoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, toastMessageDataList[4], favoriteListName, toastMessageDataList[3]);
      _newFavoritesListsHelper.AddItemsToAFavoritesList(_scenarioRegionIndustry, itemList[6]);
    }

    [When(@"the estimator take off a new favorite item")]
    public void WhenTheEstimatorTakeOffANewFavoriteItem()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInFullscreen();
    }

    [When(@"the estimator adds a length based item to the new Favorites List")]
    public void WhenTheEstimatorAddsALengthBasedItemToTheNewFavoritesList()
    {
      _newFavoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, toastMessageDataList[4], favoriteListName, toastMessageDataList[3]);
      _newFavoritesListsHelper.AddItemsToAFavoritesList(_scenarioRegionIndustry, itemList[10]);
    }
  }
}
