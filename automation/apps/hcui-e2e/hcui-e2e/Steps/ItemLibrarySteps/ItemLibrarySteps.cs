using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ItemLibrarySteps
{
  [Binding]
  public sealed class ItemLibrarySteps
  {
    private CommonHelper _commonHelper;
    private ItemHelper _itemHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemLibraryPage _itemLibraryPage;
    private ItemsPage _itemsPage;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));

    public ItemLibrarySteps(
      CommonHelper commonHelper, ItemsPage itemsPage, ItemHelper itemHelper, ItemLibraryHelper itemLibraryHelper,
      ItemLibraryPage itemLibraryPage
      )
    {
      _commonHelper = commonHelper;
      _itemHelper = itemHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _itemLibraryPage = itemLibraryPage;
      _itemsPage = itemsPage;
    }

    [Given(@"the estimator creates a count based item and length based item")]
    public void GivenTheEstimatorCreatesACountBasedItemAndLengthBasedItem()
    {
      _itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[4], itemlibraryData[3], false, true);
    }

    [Given(@"the estimator creates a count based Item Library item")]
    public void GivenTheEstimatorCreatesACountBasedItemLibraryItem()
    {
      WhenTheEstimatorCreatesACountBasedItemInAnItemList();
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
    }

    [Given(@"the estimator creates a length based item and count based item")]
    public void GivenTheEstimatorCreatesALengthBasedItemAndCountBasedItem()
    {
      _itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[3], itemlibraryData[4], true, false);
    }

    [Given(@"the estimator creates a length based Item Library item")]
    public void GivenTheEstimatorCreatesALengthBasedItemLibraryItem()
    {
      WhenTheEstimatorCreatesALengthBasedItemInAnItemList();
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
    }

    [Given(@"the estimator creates multiple count based items")]
    public void GivenTheEstimatorCreatesMultipleCountBasedItems()
    {
      _itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[2], itemlibraryData[4]);
    }

    [Given(@"the estimator creates multiple length based items")]
    public void GivenTheEstimatorCreatesMultipleLengthBasedItems()
    {
      _itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[3], itemlibraryData[6], true, true);
    }

    [Then(@"all the folders are deleted")]
    public void ThenAllTheFoldersAreDeleted()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), itemlibraryData[8].NoData);
    }

    [Then(@"all the item lists are deleted")]
    public void ThenAllTheItemListsAreDeleted()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), itemlibraryData[8].NoData);
    }

    [Then(@"the folder is created")]
    public void ThenTheFolderIsCreated()
    {
      Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), itemlibraryData[0].FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the folder is edited")]
    public void ThenTheFolderIsEdited()
    {
      Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), itemlibraryData[1].FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item list in the folder is created")]
    public void ThenTheItemListInTheFolderIsCreated()
    {
      Assert.Equal(_itemLibraryPage.ItemListDisplayedValue(), itemlibraryData[0].ItemListName);
      Assert.Equal(_itemLibraryPage.BreadcrumbFolderDisplayedValue(), itemlibraryData[0].FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item list is displayed")]
    public void ThenTheItemListIsCreated()
    {
      Assert.Equal(_itemLibraryPage.ItemListDisplayedValue(), itemlibraryData[0].ItemListName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item list is edited")]
    public void ThenTheItemListIsEdited()
    {
      Assert.Equal(_itemLibraryPage.ItemListDisplayedValue(), itemlibraryData[0].ItemListName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the subfolder is created inside the folder")]
    public void ThenTheSubfolderIsCreatedInsideTheFolder()
    {
      Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), itemlibraryData[0].SubfolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator creates a folder")]
    public void WhenTheEstimatorCreatesAFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(itemlibraryData[0].FolderName);
    }

    [When(@"the estimator creates a Length Based item in a folder")]
    public void WhenTheEstimatorCreatesALengthBasedItemInAFolder()
    {
      WhenTheEstimatorCreatesAFolder();
      _itemsPage.DoubleClickFolderDisplayed();
      _itemLibraryHelper.CreateItemListFromFolder(itemlibraryData[0].ItemListName);
      _itemHelper.CreateItem(itemlibraryData[3], true);
    }

    [Given(@"the estimator creates a length based item in an item list")]
    [When(@"the estimator creates a length based item in an item list")]
    public void WhenTheEstimatorCreatesALengthBasedItemInAnItemList()
    {
      WhenTheEstimatorCreatesAnItemList();
      _itemHelper.CreateItem(itemlibraryData[3], true);
    }

    [When(@"the estimator creates and take off an item without drawing")]
    public void WhenTheEstimatorCreatesAndTakeOffAnItemWithoutDrawing()
    {
      WhenTheEstimatorCreatesACountBasedItemInAnItemList();
    }

    [When(@"the estimator creates an item in a folder")]
    public void WhenTheEstimatorCreatesAnItemInAFolder()
    {
      WhenTheEstimatorCreatesAFolder();
      _itemsPage.DoubleClickFolderDisplayed();
      _itemLibraryHelper.CreateItemListFromFolder(itemlibraryData[0].ItemListName);
      _itemHelper.CreateItem(itemlibraryData[2]);
    }

    [Given(@"the estimator creates a count based item in an item list")]
    [When(@"the estimator creates a count based item in an item list")]
    public void WhenTheEstimatorCreatesACountBasedItemInAnItemList()
    {
      WhenTheEstimatorCreatesAnItemList();
      _itemHelper.CreateItem(itemlibraryData[2]);
    }

    [When(@"the estimator creates an item list")]
    public void WhenTheEstimatorCreatesAnItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(itemlibraryData[0].ItemListName);
    }

    [When(@"the estimator creates an item list in a folder")]
    public void WhenTheEstimatorCreatesAnItemListInAFolder()
    {
      WhenTheEstimatorCreatesAFolder();
      _itemsPage.DoubleClickFolderDisplayed();
      _itemLibraryHelper.CreateItemListFromFolder(itemlibraryData[0].ItemListName);
    }

    [When(@"the estimator creates a subfolder in a folder")]
    public void WhenTheEstimatorCreatesASubfolderInAFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(itemlibraryData[0].FolderName);
      _itemsPage.DoubleClickFolderDisplayed();
      _itemLibraryHelper.CreateSubfolder(itemlibraryData[0].SubfolderName);
    }

    [When(@"the estimator deletes all folders")]
    public void WhenTheEstimatorDeletesAllFolders()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(itemlibraryData[0].FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator deletes all item lists")]
    public void WhenTheEstimatorDeletesAllItemLists()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(itemlibraryData[0].ItemListName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator edits a folder")]
    public void WhenTheEstimatorEditsAFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(itemlibraryData[0].FolderName);
      _itemLibraryHelper.EditFolder(itemlibraryData[1].FolderName);
    }

    [When(@"the estimator edits an item list")]
    public void WhenTheEstimatorEditsAnItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(itemlibraryData[0].ItemListName);
      _itemLibraryHelper.EditItemList(itemlibraryData[1].ItemListName);
    }

    [Given(@"the estimator creates an empty size item library item in an item list")]
    public void GivenTheEstimatorCreatesAnEmptySizeItemLibraryItemInAnItemList()
    {
      WhenTheEstimatorCreatesAnItemList();
      _itemHelper.CreateItem(itemlibraryData[7]);
    }

    [When(@"there are no existing folders or item lists")]
    public void WhenThereAreNoExistingFoldersOrItemLists()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"a graphic is displayed stating that there are no folders or item lists")]
    public void ThenAGraphicIsDisplayedStatingThatThereAreNoFoldersOrItemLists()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), itemlibraryData[8].NoData);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator cancels an attempt to create a new Item List")]
    public void WhenTheEstimatorCancelsAnAttemptToCreateANewItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CancelAddNewItemList(itemlibraryData[0].ItemListName);
    }

    [Then(@"the item is not displayed in the list")]
    public void ThenTheItemIsNotDisplayedInTheList()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), itemlibraryData[8].NoData);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator cancels an attempt to create a new Folder")]
    public void WhenTheEstimatorCancelsAnAttemptToCreateANewFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CancelAddNewFolder(itemlibraryData[0].FolderName);
    }

    [Then(@"the folder is not displayed in the list")]
    public void ThenTheFolderIsNotDisplayedInTheList()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), itemlibraryData[8].NoData);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"navigates to another page and back to My Content > Item Library")]
    public void WhenNavigatesToAnotherPageAndBackToMyContentItemLibrary()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
    }

    [Then(@"the folder is displayed in the list")]
    public void ThenTheFolderIsDisplayedInTheList()
    {
      Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), itemlibraryData[0].FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item is displayed in the item list")]
    public void ThenTheItemIsDisplayedInTheItemList()
    {
      _itemHelper.CheckItemExists(itemlibraryData[2]);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }
  }
}
