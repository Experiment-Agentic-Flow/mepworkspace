using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;

namespace hcui_e2e.Helpers.ItemLibrary
{
  public class ItemLibraryHelper
  {
    private ItemHelper _itemHelper;
    private ItemLibraryPage _itemLibraryPage;
    private FavoritesListsPage _favoritesListsPage;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public ItemLibraryHelper(FavoritesListsPage favoritesListsPage, ItemHelper itemHelper, ItemLibraryPage itemLibraryPage, ProjectsPage projectsPage, Spinners spinner, WaitHelper waitHelper)
    {
      _favoritesListsPage = favoritesListsPage;
      _itemHelper = itemHelper;
      _itemLibraryPage = itemLibraryPage;
      _projectsPage = projectsPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void CancelAddNewFolder(string folderName)
    {
      _itemLibraryPage.WaitForNoItemsCardToBeVisible();
      _itemLibraryPage.ClickAddNewButton();
      _itemLibraryPage.ClickAddNewFolder();
      _itemLibraryPage.EnterFolderName(folderName);
      _itemLibraryPage.ClickCancelButton();
      WaitForAllThreeSpinnersToBeInvisible();
    }

    public void CancelAddNewItemList(string itemListName)
    {
      _itemLibraryPage.WaitForNoItemsCardToBeVisible();
      _itemLibraryPage.ClickAddNewButton();
      _itemLibraryPage.ClickAddNewItemList();
      _itemLibraryPage.EnterItemListName(itemListName);
      _itemLibraryPage.ClickCancelButton();
      WaitForAllThreeSpinnersToBeInvisible();
    }

    public void CreateFolder(string folderName)
    {
      FirstCommonStepsBeforeAddEditDeleteMyContent();
      _itemLibraryPage.ClickAddNewButton();
      _itemLibraryPage.ClickAddNewFolder();
      _itemLibraryPage.EnterFolderName(folderName);
      _itemLibraryPage.ClickAddFolderButton();
      _itemLibraryPage.WaitForFolderToBeVisible();
    }

    public void CreateItemList(string itemListName)
    {
      FirstCommonStepsBeforeAddEditDeleteMyContent();
      CommonStepsToCreateFirstItemList(itemListName);
    }

    public void CreateItemListFromFolder(string itemListName)
    {
      CommonStepsToCreateFirstItemList(itemListName);
      _itemLibraryPage.WaitForItemListToBeVisible();
    }

    public void CreateMultipleItemLists(string itemListName1, string itemListName2, EstimateLineItemData item1, EstimateLineItemData item2, bool firstItemquantityIs = false, bool secondItemquantityIs = false)
    {
      DeleteAllFolders();
      DeleteAllItemLists();
      CreateItemList(itemListName1);
      _itemHelper.CreateItem(item1, firstItemquantityIs);
      CreateSecondItemList(itemListName2);
      _itemHelper.CreateSecondItem(item2, secondItemquantityIs);
    }

    public void CreateSecondItemList(string itemListName)
    {
      FirstCommonStepsBeforeAddEditDeleteMyContent();
      CommonStepsToCreateSecondItemList(itemListName);
    }

    public void CreateSubfolder(string subfolderName)
    {
      WaitForAllThreeSpinnersToBeInvisible();
      _itemLibraryPage.WaitForBreadcrumbToBeVisible();
      _itemLibraryPage.ClickAddNewButton();
      _itemLibraryPage.ClickAddNewFolder();
      _itemLibraryPage.EnterFolderName(subfolderName);
      _itemLibraryPage.ClickAddFolderButton();
      _itemLibraryPage.WaitForFolderToBeVisible();
    }

    public void DeleteAllFolders()
    {
      FirstCommonStepsBeforeAddEditDeleteMyContent();
      var count = _itemLibraryPage.CountOfAllFoldersDisplayed();

      for (int i = 0; i < count; i++)
      {
        _itemLibraryPage.ClickFirstFolderName();
        _itemLibraryPage.ClickDeleteButton();
        _waitHelper.PowerNap("medium");
        _itemLibraryPage.ClickYesDeleteButton();
        _itemLibraryPage.WaitForYesDeleteButtonToBeInvisible();
      }
    }

    public void DeleteAllItemLists()
    {
      FirstCommonStepsBeforeAddEditDeleteMyContent();
      var count = _itemLibraryPage.CountOfAllItemListsDisplayed();

      for (int i = 0; i < count; i++)
      {
        _itemLibraryPage.ClickFirstItemListName();
        _itemLibraryPage.ClickDeleteButton();
        _waitHelper.PowerNap("medium");
        _itemLibraryPage.ClickYesDeleteButton();
        _itemLibraryPage.WaitForYesDeleteButtonToBeInvisible();
      }
    }

    public void EditFolder(string folderName)
    {
      FirstCommonStepsBeforeAddEditDeleteMyContent();
      _itemLibraryPage.ClickFolderDisplayed();
      _itemLibraryPage.ClickEditNameButton();
      _itemLibraryPage.EnterUpdatedFolderName(folderName);
      _itemLibraryPage.ClickAddFolderButton();
      _itemLibraryPage.WaitForAddFolderButtonToBeInvisible();
    }

    public void EditItemList(string itemListName)
    {
      FirstCommonStepsBeforeAddEditDeleteMyContent();
      _itemLibraryPage.ClickItemListDisplayed();
      _itemLibraryPage.ClickEditNameButton();
      _itemLibraryPage.EnterUpdatedItemListName(itemListName);
      _itemLibraryPage.ClickAddItemListButton();
    }

    public void FirstCommonStepsBeforeAddEditDeleteMyContent()
    {
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
      _itemLibraryPage.ClickMenuProjects();
      _waitHelper.WaitUntilUrlContains("projects");
      _projectsPage.WaitUntilCreateButtonVisible();
      if (_favoritesListsPage.IsMyContentMenuIsCollapsed())
      {
        _favoritesListsPage.WaitForMyContentToBeVisible();
        WaitForAllThreeSpinnersToBeInvisible();
        _favoritesListsPage.ClickMenuMyContent();
        WaitForAllThreeSpinnersToBeInvisible();
      }
      _itemLibraryPage.ClickItemLibrary();
      _waitHelper.WaitUntilUrlContains("mycontent");
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
    }

    public void WaitForAllThreeSpinnersToBeInvisible()
    {
      _spinner.WaitForBigOrangerSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void CommonStepsBeforeAddingAnItemList(string itemListName)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _itemLibraryPage.WaitForAddNewButtonToBeVisible();
      _waitHelper.PowerNap("large");
      _itemLibraryPage.ClickAddNewButton();
      _itemLibraryPage.ClickAddNewItemList();
      _itemLibraryPage.EnterItemListName(itemListName);
      _itemLibraryPage.ClickAddItemListButton();
    }

    private void CommonStepsToCreateFirstItemList(string itemListName)
    {
      CommonStepsBeforeAddingAnItemList(itemListName);
      _waitHelper.PowerNap("large");
      _itemLibraryPage.WaitForItemListToBeVisible();
    }

    private void CommonStepsToCreateSecondItemList(string itemListName)
    {
      CommonStepsBeforeAddingAnItemList(itemListName);
      _itemLibraryPage.WaitForSecondItemListToBeVisible();
    }
  }
}
