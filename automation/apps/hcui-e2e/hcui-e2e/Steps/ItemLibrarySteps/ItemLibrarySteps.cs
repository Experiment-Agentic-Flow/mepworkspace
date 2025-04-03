using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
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
    private readonly AssertHelper _assertHelper;
    private readonly CommonHelper _commonHelper;
    private readonly ItemLibraryHelper _itemLibraryHelper;
    private readonly FavoritesHelper _favoritesHelper;
    private readonly ItemsPage _itemsPage;
    private readonly List<EstimateLineItemData> _itemLibraryData;
    private readonly List<ToastMessage> _toastMessageDataList;
    private readonly string _secondListName;
    private readonly Spinners _spinner;
    private readonly FavoritesListsPage _favoritesListsPage;
    private readonly int _firstItemIndex = 0;
    private readonly int _firstListIndex = 0;
    private readonly int _secondListIndex = 1;
    private readonly string _rowIndexOfItem = "1";

    private static readonly List<FavoritesDataModel> _favoritesData = JsonConvert.DeserializeObject<List<FavoritesDataModel>>(File.ReadAllText(@"TestData/FavoritesLists/FavoritesLists.json"));

    public ItemLibrarySteps(
      AssertHelper assertHelper, CommonHelper commonHelper,
      FavoritesHelper favoritesHelper, FavoritesListsPage favoritesListsPage,
      ItemLibraryHelper itemLibraryHelper, ItemsPage itemsPage,
      Spinners spinner)
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _favoritesHelper = favoritesHelper;
      _favoritesListsPage = favoritesListsPage;
      _itemsPage = itemsPage;
      _spinner = spinner;
      _itemLibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
      _toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
      _secondListName = _favoritesData[2].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    }

    private void AssertItemsInOrder(List<(EstimateLineItemData item, int index)> itemsWithIndexes)
    {
      foreach (var (item, index) in itemsWithIndexes)
      {
        _assertHelper.AssertItemsGrid(item, index);
      }
    }

    [Then(@"the item is created")]
    public void ThenTheItemIsCreated()
    {
      _assertHelper.AssertItemsGrid(_itemLibraryData[13], _firstListIndex);
    }

    [Then(@"the estimator still sees the user defined defined order in the Custom Library after going to Custom Library tab and also navigating away")]
    public void ThenTheEstimatorStillSeesTheUserDefinedDefinedOrderNavigatingAway()
    {
      _commonHelper.SelectMenuFromMyContent("Item Library");
      _itemsPage.IsOrderButtonEnabled();
      _favoritesListsPage.IsDeleteListItemButtonEnabled();

      var itemsWithIndexes = new List<(EstimateLineItemData item, int index)>
      {
        (_itemLibraryData[2], _firstItemIndex),
        (_itemLibraryData[4], _firstItemIndex + 1)
      };

      AssertItemsInOrder(itemsWithIndexes);

      _favoritesListsPage.ClickNameDisplayed(_secondListIndex);
      _favoritesListsPage.ClickNameDisplayed(_firstListIndex);

      _itemsPage.IsOrderButtonEnabled();
      _favoritesListsPage.IsDeleteListItemButtonEnabled();

      AssertItemsInOrder(itemsWithIndexes);
    }

    [Then(@"the item is deleted")]
    public void ThenTheItemIsDeleted()
    {
      Assert.True(_itemsPage.IsNoItemsMessageDisplayed());
    }

    [Given(@"the estimator choose to create an item in the list")]
    [When(@"the estimator choose to create an item in the list")]
    public void WhenTheEstimatorChooseToCreateAnItem()
    {
      CreateItem(_itemLibraryData[9], _firstListIndex, _toastMessageDataList[10]);
    }

    [When(@"the estimator choose to delete an item in the list")]
    public void WhenTheEstimatorChooseToDeleteAnItemInTheList()
    {
      WhenTheEstimatorChooseToCreateAnItem();
      _itemLibraryHelper.DeleteAnItem(_rowIndexOfItem, _toastMessageDataList[11]);
    }

    [Given(@"the estimator creates an empty size item library item in an item list")]
    public void GivenTheEstimatorCreatesAnEmptySizeItemLibraryItemInAnItemList()
    {
      _commonHelper.CommonStepsToCreateList("Item Library");
      CreateItem(_itemLibraryData[7], _firstListIndex, _toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a length based item")]
    public void WhenTheEstimatorCreatesALengthBasedItemInAnItemList()
    {
      _commonHelper.CommonStepsToCreateList("Item Library");
      CreateItem(_itemLibraryData[3], _firstListIndex, _toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a count based item")]
    public void WhenTheEstimatorCreatesACountBasedItem()
    {
      _commonHelper.CommonStepsToCreateList("Item Library");
      CreateItem(_itemLibraryData[9], _firstListIndex, _toastMessageDataList[10]);
    }

    [Given(@"the estimator creates and edit a length based item")]
    public void GivenTheEstimatorCreatesAndEditAnItem()
    {
      WhenTheEstimatorCreatesALengthBasedItemInAnItemList();
      _itemLibraryHelper.EditAnItemAfterCreating(_itemLibraryData[11], _toastMessageDataList[12]);
    }

    [Given(@"the estimator adds the length based item to the favorites list")]
    public void GivenTheEstimatorAddsTheItemToTheFavoritesListFromAnItem()
    {
      _commonHelper.NavigateToFavoritesPageAndAddAnItem(_itemLibraryData[3]);
    }

    [Given(@"the estimator creates a new count based item in an item list")]
    public void GivenTheEstimatorCreatesANewCountBasedItemInAnItemList()
    {
      _commonHelper.CommonStepsToCreateList("Item Library");
      CreateItem(_itemLibraryData[2], _firstListIndex, _toastMessageDataList[10]);
    }

    [Given(@"the estimator adds the count based item to the favorites list")]
    public void GivenTheEstimatorAddsTheCountBasedItemToTheFavouritesList()
    {
      _commonHelper.NavigateToFavoritesPageAndAddAnItem(_itemLibraryData[2]);
    }

    [Given(@"the estimator creates a count based item and length based item")]
    public void GivenTheEstimatorCreatesACountBasedItemAndLengthBasedItem()
    {
      _commonHelper.CommonStepsToCreateList("Item Library");
      CreateItem(_itemLibraryData[4], _firstListIndex, _toastMessageDataList[10], false);
      _favoritesHelper.CreateList(_secondListName, _toastMessageDataList[3]);
      CreateItem(_itemLibraryData[3], _secondListIndex, _toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a length based item and count based item")]
    public void GivenTheEstimatorCreatesALengthBasedItemAndCountBasedItem()
    {
      _commonHelper.CommonStepsToCreateList("Item Library");
      CreateItem(_itemLibraryData[3], _firstListIndex, _toastMessageDataList[10], true);
      _favoritesHelper.CreateList(_secondListName, _toastMessageDataList[3]);
      CreateItem(_itemLibraryData[4], _secondListIndex, _toastMessageDataList[10], false);
    }

    [Given(@"the estimator creates multiple count based items")]
    public void GivenTheEstimatorCreatesMultipleCountBasedItems()
    {
      _commonHelper.CommonStepsToCreateList("Item Library");
      CreateItem(_itemLibraryData[2], _firstListIndex, _toastMessageDataList[10]);
      _favoritesHelper.CreateList(_secondListName, _toastMessageDataList[3]);
      CreateItem(_itemLibraryData[4], _firstListIndex, _toastMessageDataList[10]);
    }

    [Given(@"the estimator creates multiple folders and items in the Custom Library")]
    public void GivenTheEstimatorCreatesMultipleFolders()
    {
      _commonHelper.CommonStepsToCreateList("Item Library");
      CreateItem(_itemLibraryData[2], _firstListIndex, _toastMessageDataList[10]);
      _favoritesHelper.CreateList(_secondListName, _toastMessageDataList[3]);
      var items = new List<EstimateLineItemData> { _itemLibraryData[2], _itemLibraryData[4] };
      CreateItems(items, _firstListIndex, _toastMessageDataList[10]);
    }

    private void CreateItems(List<EstimateLineItemData> items, int listIndex, ToastMessage toastMessage)
    {
      foreach (var item in items)
      {
        _itemLibraryHelper.CreateItem(new List<EstimateLineItemData> { item }, listIndex, toastMessage);
      }
    }

    private void CreateItem(EstimateLineItemData item, int listIndex, ToastMessage toastMessage, bool quantityIs = false)
    {
      _itemLibraryHelper.CreateItem(new List<EstimateLineItemData> { item }, listIndex, toastMessage, quantityIs);
    }

    [Given(@"the estimator creates multiple length based items")]
    public void GivenTheEstimatorCreatesMultipleLengthBasedItems()
    {
      _commonHelper.CommonStepsToCreateList("Item Library");
      CreateItem(_itemLibraryData[3], _firstListIndex, _toastMessageDataList[10], true);
      _favoritesHelper.CreateList(_secondListName, _toastMessageDataList[3]);
      CreateItem(_itemLibraryData[6], _secondListIndex, _toastMessageDataList[10], true);
    }

    [When(@"the estimator choose to order the items in user defined order")]
    public void WhenTheEstimatorReordersSeveralItemsUsingDragAndDrop()
    {
      _itemsPage.ClickOrderButton();
      _itemsPage.IsDragIconDisplayed();
      _itemsPage.DragAndDropItem();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _itemsPage.IsOrderButtonEnabled();
      _favoritesListsPage.IsDeleteListItemButtonEnabled();
    }
  }
}
