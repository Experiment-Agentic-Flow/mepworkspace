using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ItemLibraryStageTestingSteps
{
  [Binding]
  public sealed class ItemLibraryStageTestingSteps
  {
    private EstimateLineItemData _itemLibrary = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];
    private EstimateLineItemData naElecItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemHelper _itemHelper;
    private ItemLibraryPage _itemLibraryPage;
    private string _noItemFound = "There are no folders or item lists here! Click \"Add New\" to add your first folder or item list.";

    public ItemLibraryStageTestingSteps(ItemLibraryHelper itemLibraryHelper, ItemLibraryPage itemLibraryPage, ItemHelper itemHelper)
    {
      _itemLibraryHelper = itemLibraryHelper;
      _itemLibraryPage = itemLibraryPage;
      _itemHelper = itemHelper;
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
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), _noItemFound);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator cancels an attempt to create a new Item List")]
    public void WhenTheEstimatorCancelsAnAttemptToCreateANewItemList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CancelAddNewItemList(_itemLibrary.ItemListName);
    }

    [Then(@"the item is not displayed in the list")]
    public void ThenTheItemIsNotDisplayedInTheList()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), _noItemFound);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator cancels an attempt to create a new Folder")]
    public void WhenTheEstimatorCancelsAnAttemptToCreateANewFolder()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CancelAddNewFolder(_itemLibrary.FolderName);
    }

    [Then(@"the folder is not displayed in the list")]
    public void ThenTheFolderIsNotDisplayedInTheList()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), _noItemFound);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"navigates to another page and back to My Content > Item Library")]
    public void WhenNavigatesToAnotherPageAndBackToMyContentItemLibrary()
    {
      _itemLibraryHelper.FirstCommonStepsBeforeAddEditDeleteMyContent();
    }

    [Then(@"the folder is displayed in the list")]
    public void ThenTheFolderIsDisplayedInTheList()
    {
      Assert.Equal(_itemLibraryPage.FolderDisplayedValue(), _itemLibrary.FolderName);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item is displayed in the item list")]
    public void ThenTheItemIsDisplayedInTheItemList()
    {
      _itemHelper.CheckItemExists(naElecItem);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }
  }
}
