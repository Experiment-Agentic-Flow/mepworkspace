using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NewFavoritesLists
{
  [Binding]
  public class FavoritesListsSteps
  {
    private CommonHelper _commonHelper;
    private ItemLibraryPage _itemLibraryPage;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<EstimateLineItemData> estimateLineItems = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"));
    private List<EstimateLineItemData> itemLibraryList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private FavoritesHelper _favoritesHelper;
    private FavoritesListsPage _newFavoritesPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private static List<FavoritesDataModel> favoritesData = JsonConvert.DeserializeObject<List<FavoritesDataModel>>(File.ReadAllText(@"TestData/FavoritesLists/FavoritesLists.json"));
    private string editedFavoriteListName = favoritesData[4].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string firstFavoriteListName = favoritesData[0].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string secondFavoriteListName = favoritesData[2].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    public FavoritesListsSteps(
      CommonHelper commonHelper, ItemLibraryPage itemLibraryPage,
      FavoritesListsPage newFavoritesPage, FavoritesHelper favoritesHelper,
      Spinners spinner, WaitHelper waitHelper
      )
    {
      _commonHelper = commonHelper;
      _itemLibraryPage = itemLibraryPage;
      _favoritesHelper = favoritesHelper;
      _newFavoritesPage = newFavoritesPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    [Given(@"selects the menu from (.*)")]
    public void GivenSelectsTheMenuFromMyContent(string menu)
    {
      _waitHelper.PowerNap("large");
      _commonHelper.SelectMenuFromMyContent(menu);
    }

    [Given(@"the estimator add a count based Item Library item to favorite")]
    public void GivenTheEstimatorAddACountBasedItemLibraryItemToFavorite()
    {
      _commonHelper.CommonStepsToAddACountBasedItemLibraryItemToFavorite();
    }

    [Given(@"the estimator add a count based Trade service item to favorite")]
    public void GivenTheEstimatorAddACountBasedTradeServiceItemToFavorite()
    {
      _commonHelper.NavigateToFavoritesPageAndAddItem(contentData[5]);
    }

    [Given(@"the estimator add a length based Item Library item to favorite")]
    public void GivenTheEstimatorAddALengthBasedItemLibraryItemToFavorite()
    {
      _commonHelper.CommonStepsToAddALengthBasedItemLibraryItemToFavorite();
    }

    [Given(@"the estimator add a length based Trade service item to favorite")]
    public void GivenTheEstimatorAddALengthtBasedTradeServiceItemToFavorite()
    {
      _commonHelper.NavigateToFavoritesPageAndAddItem(estimateLineItems[10]);
    }

    [Then(@"all the lists are deleted")]
    public void ThenAllTheListsAreDeleted()
    {
      _favoritesHelper.CheckFavoritesListDeleted();
    }

    [Then(@"the favorite item is removed")]
    public void ThenTheFavoriteItemIsRemoved()
    {
      Assert.True(_favoritesHelper.CheckFavoriteItemListIsDeleted());
    }

    [Then(@"the list is moved")]
    public void ThenTheListIsMoved()
    {
      Assert.True(_favoritesHelper.CheckFavoritesListCreated(secondFavoriteListName));
      _newFavoritesPage.ClickOnChevron();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      Assert.True(_favoritesHelper.CheckFavoritesListCreated(firstFavoriteListName, true));
    }

    [Then(@"the list is updated")]
    public void ThenTheListIsUpdated()
    {
      Assert.True(_favoritesHelper.CheckFavoritesListCreated(editedFavoriteListName));
    }

    [Then(@"the new list is created")]
    public void ThenTheNewListIsCreated()
    {
      Assert.True(_favoritesHelper.CheckFavoritesListCreated(firstFavoriteListName));
    }

    [When(@"the estimator choose to move the lists")]
    public void WhenTheEstimatorChooseToMoveTheLists()
    {
      WhenTheEstimatorCreatesANewList();
      _favoritesHelper.CreateList(secondFavoriteListName, toastMessageDataList[3]);
      _favoritesHelper.MoveAList(toastMessageDataList[9]);
    }

    [When(@"the estimator choose to remove a favorite Item Library item")]
    public void WhenTheEstimatorChooseToRemoveAFavoriteItemLibraryItem()
    {
      _commonHelper.NavigateToFavoritesPageAndAddAnItem(itemLibraryList[3]);
      _favoritesHelper.CommonStepsToDeleteAnItem(toastMessageDataList[6]);
    }

    [When(@"the estimator choose to remove a favorite Trade service item")]
    public void WhenTheEstimatorChooseToRemoveAFavoriteTradeServiceItem()
    {
      _commonHelper.NavigateToFavoritesPageAndAddItem(estimateLineItems[10]);
      _favoritesHelper.CommonStepsToDeleteAnItem(toastMessageDataList[6]);
    }

    [Given(@"the estimator creates a new list")]
    [When(@"the estimator creates a new list")]
    public void WhenTheEstimatorCreatesANewList()
    {
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _favoritesHelper.CreateList(firstFavoriteListName, toastMessageDataList[3]);
    }

    [When(@"the estimator deletes all the lists")]
    public void WhenTheEstimatorDeletesAllTheLists()
    {
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
    }

    [When(@"the estimator edits a List")]
    public void WhenTheEstimatorEditsAList()
    {
      WhenTheEstimatorCreatesANewList();
      _favoritesHelper.EditAFavoritesList(editedFavoriteListName, toastMessageDataList[8]);
    }

    [Given(@"the estimator adds the item to the favorites list from a length based Trade service item")]
    public void GivenTheEstimatorAddsTheItemToTheFavouritesListFromALengthBasedTradeServiceItem()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[1];
      _commonHelper.SelectMenuFromMyContent("Favorites Lists");
      _favoritesHelper.CommonMethodToCreateFavoriteList(toastMessageDataList[4], firstFavoriteListName, toastMessageDataList[3]);
      _favoritesHelper.AddItemToFavoritesFromTradeService(searchItem);
    }

    [Given(@"the estimator adds the item to the favourites list from a count based Trade service item")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromACountBasedTradeServiceItem()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[0];
      _commonHelper.SelectMenuFromMyContent("Favorites Lists");
      _favoritesHelper.CommonMethodToCreateFavoriteList(toastMessageDataList[4], firstFavoriteListName, toastMessageDataList[3]);
      _favoritesHelper.AddItemToFavoritesFromTradeService(searchItem);
    }

    [Given(@"the estimator takeoff a Count based Trade Service item from Favorites in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedTradeServiceFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInGraphical();
    }

    [Given(@"the estimator takeoff a Length based Trade Service item from Favorites in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemInGraphical();
    }
  }
}
