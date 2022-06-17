using hcui_e2e.Helper.ItemLibrary;
using hcui_e2e.Pages.ItemLibrary;
using Newtonsoft.Json;
using Shouldly;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ItemLibrarySteps
{
  [Binding]
  public sealed class ItemLibrarySteps
  {
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemLibraryPage _itemLibraryPage;
    private ItemLibrary _itemLibrary = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];
    private ItemLibrary _updatedItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[1];
    private string _noItemFound = "There are no folders or item lists here! Click \"Add New\" to add your first folder or item list.";

    public ItemLibrarySteps(ItemLibraryHelper itemLibraryHelper, ItemLibraryPage itemLibraryPage)
    {
      _itemLibraryHelper = itemLibraryHelper;
      _itemLibraryPage = itemLibraryPage;
    }

    [When(@"the user creates a folder")]
    public void WhenTheUserCreatesAFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(_itemLibrary.FolderName);
    }

    [Then(@"the folder is created")]
    public void ThenTheFolderIsCreated()
    {
      //putting something just below to troubleshoot
      _itemLibraryPage.ClickAddNewButton();
      _itemLibraryPage.FolderDisplayedValue().ShouldBe(_itemLibrary.FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the user deletes all folders")]
    public void WhenTheUserDeletesAllFolders()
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
      _itemLibraryPage.NoItemsMessageValue().ShouldBe(_noItemFound);
    }

    [When(@"the user edits a folder")]
    public void WhenTheUserEditsAFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateFolder(_itemLibrary.FolderName);
      _itemLibraryHelper.EditFolder(_updatedItem.FolderName);
    }

    [Then(@"the folder is edited")]
    public void ThenTheFolderIsEdited()
    {
      _itemLibraryPage.FolderDisplayedValue().ShouldBe(_updatedItem.FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the user creates an item list")]
    public void WhenTheUserCreatesAnItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
    }

    [Then(@"the item list is created")]
    public void ThenTheItemListIsCreated()
    {
      _itemLibraryPage.ItemListDisplayedValue().ShouldBe(_itemLibrary.ItemListName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the user deletes all item lists")]
    public void WhenTheUserDeletesAllItemLists()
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
      _itemLibraryPage.NoItemsMessageValue().ShouldBe(_noItemFound);
    }

    [When(@"the user edits an item list")]
    public void WhenTheUserEditsAnItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _itemLibraryHelper.EditItemList(_updatedItem.ItemListName);
    }

    [Then(@"the item list is edited")]
    public void ThenTheItemListIsEdited()
    {
      _itemLibraryPage.ItemListDisplayedValue().ShouldBe(_updatedItem.ItemListName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }
  }
}

