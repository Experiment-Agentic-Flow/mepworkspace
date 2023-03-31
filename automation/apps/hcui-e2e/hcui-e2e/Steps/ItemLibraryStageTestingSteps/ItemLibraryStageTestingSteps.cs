using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Pages.ItemLibrary;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ItemLibrarySteps
{
  [Binding]
  public sealed class ItemLibraryStageTestingSteps
  {
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemLibraryPage _itemLibraryPage;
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
    }

    [Then(@"a graphic is displayed stating that there are no folders or item lists")]
    public void ThenAGraphicIsDisplayedStatingThatThereAreNoFoldersOrItemLists()
    {
      Assert.Equal(_itemLibraryPage.NoItemsMessageValue(), _noItemFound);
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
    }

  }
}

