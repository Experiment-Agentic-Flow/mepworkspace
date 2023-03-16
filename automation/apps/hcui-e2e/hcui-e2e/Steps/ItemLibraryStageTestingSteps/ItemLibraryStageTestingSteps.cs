using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Pages.ItemLibrary;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ItemLibrarySteps
{
  [Binding]
  public sealed class ItemLibraryStageTestingSteps
  {
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemLibraryPage _itemLibraryPage;
    //private ItemLibrary _itemLibrary = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];
    //private ItemLibrary _updatedItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[1];
    private string _noItemFound = "There are no folders or item lists here! Click \"Add New\" to add your first folder or item list.";

    public ItemLibraryStageTestingSteps(ItemLibraryHelper itemLibraryHelper, ItemLibraryPage itemLibraryPage)
    {
      _itemLibraryHelper = itemLibraryHelper;
      _itemLibraryPage = itemLibraryPage;
    }

    [When(@"there are no existing folders or item lists")]
    public void WhenThereAreNoExistingFoldersOrItemLists()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      //_itemLibraryHelper.CreateFolder(_itemLibrary.FolderName);
    }

    [Then(@"a graphic is displayed stating that there are no folders or item lists")]
    public void ThenAGraphicIsDisplayedStatingThatThereAreNoFoldersOrItemLists()
    {
      //Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), _itemLibrary.FolderName);
      //Assert.True(_itemsPage.AreThereAnyItems());
      Assert.True
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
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

    [Then(@"all the folders are deleted")]
    public void ThenAllTheFoldersAreDeleted()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), _noItemFound);
    }

    [When(@"the estimator edits a folder")]
    public void WhenTheEstimatorEditsAFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(_itemLibrary.FolderName);
      _itemLibraryHelper.EditFolder(_updatedItem.FolderName);
    }

    [Then(@"the folder is edited")]
    public void ThenTheFolderIsEdited()
    {
      Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), _updatedItem.FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator creates an item list")]
    public void WhenTheEstimatorCreatesAnItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
    }

    [Then(@"the item list is created")]
    public void ThenTheItemListIsCreated()
    {
      Assert.Equal(_itemLibraryPage.ItemListDisplayedValue(), _itemLibrary.ItemListName);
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

    [Then(@"all the item lists are deleted")]
    public void ThenAllTheItemListsAreDeleted()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), _noItemFound);
    }

    [When(@"the estimator edits an item list")]
    public void WhenTheEstimatorEditsAnItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemLibraryHelper.EditItemList(_updatedItem.ItemListName);
    }

    [Then(@"the item list is edited")]
    public void ThenTheItemListIsEdited()
    {
      Assert.Equal(_itemLibraryPage.ItemListDisplayedValue(), _itemLibrary.ItemListName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }
  }
}

