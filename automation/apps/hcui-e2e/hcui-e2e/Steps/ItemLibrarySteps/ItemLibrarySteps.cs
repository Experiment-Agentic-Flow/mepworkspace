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
    private EstimateLineItemData _itemLibrary = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];
    private EstimateLineItemData _itemLibrary02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[8];
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemLibraryPage _itemLibraryPage;
    private ItemsPage _itemsPage;
    private string _noItemFound = "There are no folders or item lists here! Click \"Add New\" to add your first folder or item list.";
    private EstimateLineItemData _updatedItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[1];
    private EstimateLineItemData naElecItem_CountBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private EstimateLineItemData naElecItem_lengthBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private EstimateLineItemData naElecItem_lengthBased02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[9];
    private EstimateLineItemData naElecItem02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[7];
    private EstimateLineItemData naElecItem_EmptySize = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[10];

    public ItemLibrarySteps(CommonHelper commonHelper, ItemsPage itemsPage, ItemHelper itemHelper, ItemLibraryHelper itemLibraryHelper, ItemLibraryPage itemLibraryPage)
    {
      _commonHelper = commonHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _itemLibraryPage = itemLibraryPage;
      _itemsPage = itemsPage;
      _itemHelper = itemHelper;
    }

    [Given(@"the estimator creates a count based item and length based item")]
    public void GivenTheEstimatorCreatesACountBasedItemAndLengthBasedItem()
    {
      _itemLibraryHelper.CreateMultipleItemLists(_itemLibrary.ItemListName, _itemLibrary02.ItemListName, naElecItem02, naElecItem_lengthBased, false, true);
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
      _itemLibraryHelper.CreateMultipleItemLists(_itemLibrary.ItemListName, _itemLibrary02.ItemListName, naElecItem_lengthBased, naElecItem02, true, false);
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
      _itemLibraryHelper.CreateMultipleItemLists(_itemLibrary.ItemListName, _itemLibrary02.ItemListName, naElecItem_CountBased, naElecItem02);
    }

    [Given(@"the estimator creates multiple length based items")]
    public void GivenTheEstimatorCreatesMultipleLengthBasedItems()
    {
      _itemLibraryHelper.CreateMultipleItemLists(_itemLibrary.ItemListName, _itemLibrary02.ItemListName, naElecItem_lengthBased, naElecItem_lengthBased02, true, true);
    }

    [Then(@"all the folders are deleted")]
    public void ThenAllTheFoldersAreDeleted()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), _noItemFound);
    }

    [Then(@"all the item lists are deleted")]
    public void ThenAllTheItemListsAreDeleted()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), _noItemFound);
    }

    [Then(@"the folder is created")]
    public void ThenTheFolderIsCreated()
    {
      Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), _itemLibrary.FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the folder is edited")]
    public void ThenTheFolderIsEdited()
    {
      Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), _updatedItem.FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item list in the folder is created")]
    public void ThenTheItemListInTheFolderIsCreated()
    {
      Assert.Equal(_itemLibraryPage.ItemListDisplayedValue(), _itemLibrary.ItemListName);
      Assert.Equal(_itemLibraryPage.BreadcrumbFolderDisplayedValue(), _itemLibrary.FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item list is displayed")]
    public void ThenTheItemListIsCreated()
    {
      Assert.Equal(_itemLibraryPage.ItemListDisplayedValue(), _itemLibrary.ItemListName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item list is edited")]
    public void ThenTheItemListIsEdited()
    {
      Assert.Equal(_itemLibraryPage.ItemListDisplayedValue(), _itemLibrary.ItemListName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the subfolder is created inside the folder")]
    public void ThenTheSubfolderIsCreatedInsideTheFolder()
    {
      Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), _itemLibrary.SubfolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator creates a folder")]
    public void WhenTheEstimatorCreatesAFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(_itemLibrary.FolderName);
    }

    [When(@"the estimator creates a Length Based item in a folder")]
    public void WhenTheEstimatorCreatesALengthBasedItemInAFolder()
    {
      WhenTheEstimatorCreatesAFolder();
      _itemsPage.DoubleClickFolderDisplayed();
      _itemLibraryHelper.CreateItemListFromFolder(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem_lengthBased, true);
    }

    [Given(@"the estimator creates a length based item in an item list")]
    [When(@"the estimator creates a length based item in an item list")]
    public void WhenTheEstimatorCreatesALengthBasedItemInAnItemList()
    {
      WhenTheEstimatorCreatesAnItemList();
      _itemHelper.CreateItem(naElecItem_lengthBased, true);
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
      _itemLibraryHelper.CreateItemListFromFolder(_itemLibrary.ItemListName);
      _itemHelper.CreateItem(naElecItem_CountBased);
    }

    [Given(@"the estimator creates a count based item in an item list")]
    [When(@"the estimator creates a count based item in an item list")]
    public void WhenTheEstimatorCreatesACountBasedItemInAnItemList()
    {
      WhenTheEstimatorCreatesAnItemList();
      _itemHelper.CreateItem(naElecItem_CountBased);
    }

    [When(@"the estimator creates an item list")]
    public void WhenTheEstimatorCreatesAnItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
    }

    [When(@"the estimator creates an item list in a folder")]
    public void WhenTheEstimatorCreatesAnItemListInAFolder()
    {
      WhenTheEstimatorCreatesAFolder();
      _itemsPage.DoubleClickFolderDisplayed();
      _itemLibraryHelper.CreateItemListFromFolder(_itemLibrary.ItemListName);
    }

    [When(@"the estimator creates a subfolder in a folder")]
    public void WhenTheEstimatorCreatesASubfolderInAFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(_itemLibrary.FolderName);
      _itemsPage.DoubleClickFolderDisplayed();
      _itemLibraryHelper.CreateSubfolder(_itemLibrary.SubfolderName);
    }

    [When(@"the estimator deletes all folders")]
    public void WhenTheEstimatorDeletesAllFolders()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(_itemLibrary.FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator deletes all item lists")]
    public void WhenTheEstimatorDeletesAllItemLists()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator edits a folder")]
    public void WhenTheEstimatorEditsAFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(_itemLibrary.FolderName);
      _itemLibraryHelper.EditFolder(_updatedItem.FolderName);
    }

    [When(@"the estimator edits an item list")]
    public void WhenTheEstimatorEditsAnItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemLibraryHelper.EditItemList(_updatedItem.ItemListName);
    }

    [Given(@"the estimator creates an empty size item library item in an item list")]
    public void GivenTheEstimatorCreatesAnEmptySizeItemLibraryItemInAnItemList()
    {
      WhenTheEstimatorCreatesAnItemList();
      _itemHelper.CreateItem(naElecItem_EmptySize);
    }
  }
}
