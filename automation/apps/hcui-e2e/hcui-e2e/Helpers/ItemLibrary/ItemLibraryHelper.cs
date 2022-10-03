using hcui_e2e.Pages.ItemLibrary;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.project.Pages;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Helpers.ItemLibrary
{
  [Binding]
  public class ItemLibraryHelper
  {
    private ItemLibraryPage _itemLibraryPage;
    private ProjectsPage _projectsPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public ItemLibraryHelper(WebDriverManager webDriverManager, ItemLibraryPage itemLibraryPage, ProjectsPage projectsPage)
    {
      _itemLibraryPage = itemLibraryPage;
      _projectsPage = projectsPage;
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public void CreateFolder(string folderName)
    {
      _itemLibraryPage.ClickMenuProjects();
      _waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      _projectsPage.WaitUntilCreateButtonVisible();
      _itemLibraryPage.ClickMenuMyContent();
      _waitHelper.WaitUntilUrlContains("mycontent", Times.MINUTE);
      WaitForAllThreeSpinnersToBeInvisible();
      _itemLibraryPage.ClickAddNewButton();
      _itemLibraryPage.ClickAddNewFolder();
      _itemLibraryPage.EnterFolderName(folderName);
      _itemLibraryPage.ClickAddFolderButton();
      _itemLibraryPage.WaitForAddFolderButtonToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();
    }

    public void CreateItemList(string itemListName)
    {
      _itemLibraryPage.ClickMenuProjects();
      _waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      _projectsPage.WaitUntilCreateButtonVisible();
      _itemLibraryPage.ClickMenuMyContent();
      _waitHelper.WaitUntilUrlContains("mycontent", Times.MINUTE);
      _itemLibraryPage.WaitForAddFolderButtonToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();
      _itemLibraryPage.ClickAddNewButton();
      _itemLibraryPage.ClickAddNewItemList();
      _itemLibraryPage.EnterItemListName(itemListName);
      _itemLibraryPage.ClickAddItemListButton();
      _itemLibraryPage.WaitForAddFolderButtonToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();
    }

    public void DeleteAllFolders()
    {
      _itemLibraryPage.ClickMenuProjects();
      _waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      _projectsPage.WaitUntilCreateButtonVisible();
      _itemLibraryPage.ClickMenuMyContent();
      _waitHelper.WaitUntilUrlContains("mycontent", Times.MINUTE);
      WaitForAllThreeSpinnersToBeInvisible();
      _itemLibraryPage.ClickAddNewButton();
      var count = _itemLibraryPage.CountOfAllFoldersDisplayed();
      for (int i = 0; i < count; i++)
      {
        _itemLibraryPage.ClickFirstFolderName();
        _itemLibraryPage.ClickDeleteButton();
        _itemLibraryPage.YesDeleteButtonIsClickable();
        _itemLibraryPage.WaitForDeleteButtonToBeInvisible();
        _itemLibraryPage.ClickYesDeleteButton();
        _itemLibraryPage.WaitForYesDeleteButtonToBeInvisible();
      }
    }

    public void DeleteAllItemLists()
    {
      _itemLibraryPage.ClickMenuProjects();
      _waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      _projectsPage.WaitUntilCreateButtonVisible();
      _itemLibraryPage.ClickMenuMyContent();
      _waitHelper.WaitUntilUrlContains("mycontent", Times.MINUTE);
      WaitForAllThreeSpinnersToBeInvisible();
      _itemLibraryPage.ClickAddNewButton();

      var count = _itemLibraryPage.CountOfAllItemListsDisplayed();
      for (int i = 0; i < count; i++)
      {
        _itemLibraryPage.ClickFirstItemListName();
        _itemLibraryPage.ClickDeleteButton();
        _itemLibraryPage.YesDeleteButtonIsClickable();
        _itemLibraryPage.WaitForDeleteButtonToBeInvisible();
        _itemLibraryPage.ClickYesDeleteButton();
        _itemLibraryPage.WaitForYesDeleteButtonToBeInvisible();
      }

    }

    public void EditFolder(string folderName)
    {
      _itemLibraryPage.ClickMenuProjects();
      _waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      _projectsPage.WaitUntilCreateButtonVisible();
      _itemLibraryPage.ClickMenuMyContent();
      _waitHelper.WaitUntilUrlContains("mycontent", Times.MINUTE);
      _itemLibraryPage.WaitForAddFolderButtonToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();
      _itemLibraryPage.ClickFolderDisplayed();
      _itemLibraryPage.ClickEditNameButton();
      _itemLibraryPage.EnterUpdatedFolderName(folderName);
      _itemLibraryPage.ClickAddFolderButton();
      _itemLibraryPage.WaitForAddFolderButtonToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();
    }

    public void EditItemList(string itemListName)
    {
      _itemLibraryPage.ClickMenuProjects();
      _waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      _projectsPage.WaitUntilCreateButtonVisible();
      _itemLibraryPage.ClickMenuMyContent();
      _waitHelper.WaitUntilUrlContains("mycontent", Times.MINUTE);
      _itemLibraryPage.WaitForAddFolderButtonToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();
      _itemLibraryPage.ClickItemListDisplayed();
      _itemLibraryPage.ClickEditNameButton();
      _itemLibraryPage.EnterUpdatedItemListName(itemListName);
      _itemLibraryPage.ClickAddItemListButton();
      _itemLibraryPage.WaitForAddFolderButtonToBeVisible();
      _itemLibraryPage.WaitForSpinnerIconToBeInvisible();
      WaitForAllThreeSpinnersToBeInvisible();
    }

      public void WaitForAllThreeSpinnersToBeInvisible()
      {
        _itemLibraryPage.WaitForBigOrangerSpinnerSpinnerToBeInvisible();
        _itemLibraryPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
        _itemLibraryPage.WaitForTinyBlueSpinnerToBeInvisible();
      }
    }
  }

