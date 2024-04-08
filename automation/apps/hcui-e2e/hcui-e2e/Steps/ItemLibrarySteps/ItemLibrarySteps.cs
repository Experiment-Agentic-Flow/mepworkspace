using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NewItemLibrarySteps
{
  [Binding]
  public class ItemLibrarySteps
  {
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private FavoritesHelper _favoritesHelper;
    private ItemsPage _itemsPage;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private int listIndex = 0;
    private int secondListIndex = 1;
    private string rowIndexOfItem = "1";
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private string firsListName = favoritesData[0].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string secondListName = favoritesData[2].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private static List<FavoritesDataModel> favoritesData = JsonConvert.DeserializeObject<List<FavoritesDataModel>>(File.ReadAllText(@"TestData/FavoritesLists/FavoritesLists.json"));

    public ItemLibrarySteps(
      AssertHelper assertHelper, CommonHelper commonHelper,
      FavoritesHelper FavoritesListsHelper,
     ItemLibraryHelper ItemLibraryHelper, ItemsPage ItemsPage
      )
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _itemLibraryHelper = ItemLibraryHelper;
      _favoritesHelper = FavoritesListsHelper;
      _itemsPage = ItemsPage;
    }

    [Then(@"the item is created")]
    public void ThenTheItemIsCreated()
    {
      _assertHelper.AssertItemsGrid(itemlibraryData[9], listIndex);
    }

    [Then(@"the item is deleted")]
    public void ThenTheItemIsDeleted()
    {
      Assert.Equal(itemlibraryData[10].NoData, _itemsPage.NoItemsMessageValue());
    }

    [Given(@"the estimator choose to create an item in the list")]
    [When(@"the estimator choose to create an item in the list")]
    public void WhenTheEstimatorChooseToCreateAnItem()
    {
      var item = new List<EstimateLineItemData>() { itemlibraryData[9] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10]);
    }

    [When(@"the estimator choose to delete an item in the list")]
    public void WhenTheEstimatorChooseToDeleteAnItemInTheList()
    {
      WhenTheEstimatorChooseToCreateAnItem();
      _itemLibraryHelper.DeleteAnItem(rowIndexOfItem, toastMessageDataList[11]);
    }

    [Given(@"the estimator creates a length based item")]
    public void WhenTheEstimatorCreatesALengthBasedItemInAnItemList()
    {
      _commonHelper.SelectMenuFromMyContent("Item Library");
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _favoritesHelper.CreateList(firsListName, toastMessageDataList[3]);
      var item = new List<EstimateLineItemData>() { itemlibraryData[3] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a count based item")]
    public void WhenTheEstimatorCreatesACountBasedItem()
    {
      _commonHelper.SelectMenuFromMyContent("Item Library");
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _favoritesHelper.CreateList(firsListName, toastMessageDataList[3]);
      var item = new List<EstimateLineItemData>() { itemlibraryData[9] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10]);
    }

    [Given(@"the estimator creates and edit a length based item")]
    public void GivenTheEstimatorCreatesAndEditAnItem()
    {
      WhenTheEstimatorCreatesALengthBasedItemInAnItemList();
      _itemLibraryHelper.EditAnItemAfterCreating(itemlibraryData[11], toastMessageDataList[12]);
    }

    [Given(@"the estimator adds the length based item to the favorites list")]
    public void GivenTheEstimatorAddsTheItemToTheFavoritesListFromAnItem()
    {
      _commonHelper.NavigateToFavoritesPageAndAddAnItem(itemlibraryData[3]);
    }

    [Given(@"the estimator creates a new count based item in an item list")]
    public void GivenTheEstimatorCreatesANewCountBasedItemInAnItemList()
    {
      _commonHelper.SelectMenuFromMyContent("Item Library");
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _favoritesHelper.CreateList(firsListName, toastMessageDataList[3]);
      var item = new List<EstimateLineItemData>() { itemlibraryData[2] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10]);
    }

    [Given(@"the estimator adds the count based item to the favorites list")]
    public void GivenTheEstimatorAddsTheCountBasedItemToTheFavouritesList()
    {
      _commonHelper.NavigateToFavoritesPageAndAddAnItem(itemlibraryData[2]);
    }

    // cut

    [Given(@"the estimator creates a count based item and length based item")]
    public void GivenTheEstimatorCreatesACountBasedItemAndLengthBasedItem()
    {
      _commonHelper.SelectMenuFromMyContent("Item Library");
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _favoritesHelper.CreateList(firsListName, toastMessageDataList[3]);
      var item = new List<EstimateLineItemData>() { itemlibraryData[4] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10], false);

      _commonHelper.SelectMenuFromMyContent("Favorites Lists");
      _commonHelper.SelectMenuFromMyContent("Item Library");

      _favoritesHelper.CreateList(secondListName, toastMessageDataList[3]);
      var item2 = new List<EstimateLineItemData>() { itemlibraryData[3] };
      _itemLibraryHelper.CreateItem(item2, secondListIndex, toastMessageDataList[10], true);

      //_itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[4], itemlibraryData[3], false, true);
    }

    [Given(@"the estimator creates a length based item and count based item")]
    public void GivenTheEstimatorCreatesALengthBasedItemAndCountBasedItem()
    {
      _commonHelper.SelectMenuFromMyContent("Item Library");
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _favoritesHelper.CreateList(firsListName, toastMessageDataList[3]);
      var item = new List<EstimateLineItemData>() { itemlibraryData[3] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10], true);

      _commonHelper.SelectMenuFromMyContent("Favorites Lists");
      _commonHelper.SelectMenuFromMyContent("Item Library");

      _favoritesHelper.CreateList(secondListName, toastMessageDataList[3]);
      var item2 = new List<EstimateLineItemData>() { itemlibraryData[4] };
      _itemLibraryHelper.CreateItem(item2, secondListIndex, toastMessageDataList[10], false);

      //_itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[3], itemlibraryData[4], true, false);
    }

    [Given(@"the estimator creates multiple count based items")]
    public void GivenTheEstimatorCreatesMultipleCountBasedItems()
    {
      _commonHelper.SelectMenuFromMyContent("Item Library");
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _favoritesHelper.CreateList(firsListName, toastMessageDataList[3]);
      var item = new List<EstimateLineItemData>() { itemlibraryData[2] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10]);

      _commonHelper.SelectMenuFromMyContent("Favorites Lists");
      _commonHelper.SelectMenuFromMyContent("Item Library");

      _favoritesHelper.CreateList(secondListName, toastMessageDataList[3]);
      var item2 = new List<EstimateLineItemData>() { itemlibraryData[4] };
      _itemLibraryHelper.CreateItem(item2, secondListIndex, toastMessageDataList[10]);
      // _itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[2], itemlibraryData[4]);
    }

    [Given(@"the estimator creates multiple length based items")]
    public void GivenTheEstimatorCreatesMultipleLengthBasedItems()
    {
      _commonHelper.SelectMenuFromMyContent("Item Library");
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _favoritesHelper.CreateList(firsListName, toastMessageDataList[3]);
      var item = new List<EstimateLineItemData>() { itemlibraryData[3] };
      _itemLibraryHelper.CreateItem(item, listIndex, toastMessageDataList[10], true);

      _commonHelper.SelectMenuFromMyContent("Favorites Lists");
      _commonHelper.SelectMenuFromMyContent("Item Library");

      _favoritesHelper.CreateList(secondListName, toastMessageDataList[3]);
      var item2 = new List<EstimateLineItemData>() { itemlibraryData[6] };
      _itemLibraryHelper.CreateItem(item2, secondListIndex, toastMessageDataList[10], true);
      //_itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[3], itemlibraryData[6], true, true);
    }
  }
}
