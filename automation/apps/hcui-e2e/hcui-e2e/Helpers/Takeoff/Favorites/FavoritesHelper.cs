using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Takeoff;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Xunit;

namespace hcui_e2e.Helpers.Takeoff.favoritesHelper
{
  public class FavoritesHelper
  {
    private AddItemsPage _addItemsPage;
    private ContentSearchPage _contentSearchPage;
    private FavoritesListsPage _favoritesListsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private NavigationMenuPage _navigationMenuPage;

    public FavoritesHelper(
       ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper, AddItemsPage addItemsPage, FavoritesListsPage favoritesListsPage, NavigationMenuPage navigationMenuPage
      )
    {
      _addItemsPage = addItemsPage;
      _contentSearchPage = contentSearchPage;
      _favoritesListsPage = favoritesListsPage;
      _navigationMenuPage = navigationMenuPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void AddItemToAFavoritesList(string regionIndustry, EstimateLineItemData searchItem)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      _addItemsPage.EnterItemSearchText(searchItem.SearchString);
      _addItemsPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      if (regionIndustry == "USElec")
      {
        _addItemsPage.WaitForUSCatalogNumberToBeVisible();
        _addItemsPage.ClickUSListAt(searchItem.CatalogNumber);
        _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      }
      else if (regionIndustry == "CAElec")
      {
        _addItemsPage.WaitForCanCatalogNumberToBeVisible();
        WaitForAllThreeSpinnersToBeInvisible();
        _addItemsPage.ClickCAListAt(searchItem.CatalogNumber);
        WaitForAllThreeSpinnersToBeInvisible();
      }
      else
      {
        CommonStepsToClickItemToAFavoritesList(searchItem);
      }

      CommonStepsToAddItemToAFavoritesList();
    }

    public void AddItemToFavoritesFromAssemblies(EstimateLineItemData searchItem)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      _addItemsPage.EnterItemSearchText(searchItem.SearchString);
      _addItemsPage.ClickSearchButton();
      _addItemsPage.WaitForAssemblyDescriptionToBeVisible();
      _addItemsPage.ClickAssemblyAt(searchItem.SearchString);
      CommonStepsToAddItemToAFavoritesList();
    }

    public void AddItemToFavoritesFromItemLibrary(EstimateLineItemData searchItem)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      _addItemsPage.ClickFirstItemListFolder();
      CommonStepsToClickItemToAFavoritesList(searchItem);
      CommonStepsToAddItemToAFavoritesList();
    }

    public void AddItemToFavoritesFromTradeService(EstimateLineItemData searchItem)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      _addItemsPage.EnterItemSearchText(searchItem.CatalogNumber);
      _addItemsPage.ClickSearchButton();
      _addItemsPage.WaitForItemDescriptionToBeVisible();
      _addItemsPage.WaitForCatalogNumberToBeVisible();
      _addItemsPage.ClickItemAt(searchItem.SearchString);
      CommonStepsToAddItemToAFavoritesList();
    }

    public void CancelCreateFavoritesList(string regionIndustry, string FavoritesListName)
    {
      NavigateToFavoritesHelper();
      _favoritesListsPage.ClickCreateListButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      _favoritesListsPage.EnterName(FavoritesListName);
      _favoritesListsPage.ClickCancelButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
    }

    public void CancelDeleteAFavoritesList(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
      var count = _favoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(favoritesListName, _favoritesListsPage.NameDisplayedValue());
          _favoritesListsPage.ClickDeleteFavouriteListButton();
          _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
          _favoritesListsPage.ClickCancelButtonInTheDeleteItem();
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
    }

    public bool CheckFavoritesListCreated(string regionIndustry, string favoritesListName, string industry = "default")
    {
      NavigateToFavoritesHelper();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();

      if (industry == "default")
      {
        if (regionIndustry == "CHMech" || regionIndustry == "CAMech" || regionIndustry == "USMech" || regionIndustry == "UKMech")
        {
          industry = "Mechanical";
        }
        else
        {
          industry = "Electrical";
        }
      }

      _favoritesListsPage.WaitForTitleNameToBeVisible(favoritesListName);
      _favoritesListsPage.ClickTitleName(favoritesListName);

      try
      {
        Assert.Equal(favoritesListName, _favoritesListsPage.NameDisplayedValue());
        Assert.Equal(industry, _favoritesListsPage.IndustryDisplayed());
        return true;
      }
      catch (System.Exception)
      {
        return false;
      }
    }

    public bool CheckFavoritesListDeleted()
    {
      NavigateToFavoritesHelper();
      var count = _favoritesListsPage.CountNameDisplayed();
      bool listDeleted = true;

      if (count > 0)
      {
        listDeleted = false;
        return listDeleted;
      }
      return listDeleted;
    }

    public bool CheckFavoritesListEdited(string favoritesListNameEdited)
    {
      NavigateToFavoritesHelper();
      bool listEdited = false;
      _favoritesListsPage.WaitForEditedTitleNameToBeVisible(favoritesListNameEdited);
      _favoritesListsPage.ClickEditedTitleName(favoritesListNameEdited);

      try
      {
        Assert.Equal(favoritesListNameEdited, _favoritesListsPage.NameDisplayedValue());
        listEdited = true;
      }
      catch (System.Exception)
      {
        listEdited = false;
      }
      return listEdited;
    }

    public bool CheckFavoritesListNotCreated(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
      var count = _favoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(favoritesListName, _favoritesListsPage.NameDisplayedAt(i));
          return false;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
      return true;
    }

    public bool CheckFavoritesListNotDeleted(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
      var count = _favoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(favoritesListName, _favoritesListsPage.NameDisplayedAt(i));
          return true;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
      return false;
    }

    public void CommonMethodToCreateFavoriteList(string FavoritesListName)
    {
      DeleteAllFavoritesLists();
      CreateFavoritesList(FavoritesListName);
      SelectAFavoritesList(FavoritesListName);
    }

    public void CommonStepsToAddItemToAFavoritesList()
    {
      _addItemsPage.WaitForAddToListButtonDisabledToBeInvisible();
      _addItemsPage.ClickAddToListButton();
      _addItemsPage.WaitForToastMessageToBeVisible();
      _addItemsPage.WaitForToastMessageToNotBeVisible();
      _addItemsPage.clickCloseIcon();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateFavoritesList(string FavoritesListName)
    {
      NavigateToFavoritesHelper();
      _favoritesListsPage.ClickCreateListButton();
      _favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      _favoritesListsPage.EnterName(FavoritesListName);
      _favoritesListsPage.IsCreateButtonEnabled();
      _favoritesListsPage.ClickSaveButton();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
    }

    public void CreateFavoritesListWithDuplicateName(string FavoritesListName)
    {
      NavigateToFavoritesHelper();

      _favoritesListsPage.ClickCreateListButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      _favoritesListsPage.EnterName(FavoritesListName);
    }

    public void DeleteAllFavoritesLists()
    {
      NavigateToFavoritesHelper();
      _navigationMenuPage.ClickMainMenu();
      var count = _favoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < count; i++)
      {
        try
        {
          _favoritesListsPage.WaitForNameToExist();
          _favoritesListsPage.ClickNameDisplayed(i);
          _favoritesListsPage.ClickDeleteFavouriteListButton();
          _spinner.WaitForWhiteBlueSpinnerToBeVisible();
          _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
          _favoritesListsPage.WaitForCancelButtonToBeVisible();
          _favoritesListsPage.ClickModalSubmit();
          _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
          _favoritesListsPage.WaitForCancelButtonToBeInvisible();
          _favoritesListsPage.WaitForFavoritesListsToBeVisible();
          i--;
          count--;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
    }

    public void DeleteItemsFromAFavoritesList()
    {
      _favoritesListsPage.WaitCatalogNumberExists();
      _favoritesListsPage.ClickFavoriteItemAt(0);
      _favoritesListsPage.ClickDeleteFavouriteItemButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditAFavoritesList(string favoritesListName, string favoritesListNameEdited)
    {
      NavigateToFavoritesHelper();
      _favoritesListsPage.WaitForTitleNameToBeVisible(favoritesListName);
      _favoritesListsPage.ClickTitleName(favoritesListName);
      _favoritesListsPage.ClickEditButton();
      _favoritesListsPage.ClearName();
      _favoritesListsPage.EnterName(favoritesListNameEdited);
      _favoritesListsPage.ClickCreateButton();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      NavigateToFavoritesHelper();
      _favoritesListsPage.WaitForEditedTitleNameToBeVisible(favoritesListNameEdited);
    }

    public void EditsAFavoritesListNameAndDoesNotSave(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
      var count = _favoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.ClickNameDisplayed(i);

        try
        {
          Assert.Equal(favoritesListName, _favoritesListsPage.NameDisplayedValue());
          _favoritesListsPage.ClickEditButton();
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
    }

    public void EnterNotUniqueName(string favoritesListName)
    {
      _favoritesListsPage.EnterUpdatedName(favoritesListName);
    }

    public int GetRegionIndex(string regionIndustry)
    {
      switch (regionIndustry)
      {
        case "CAElec":
          return 0;

        case "CAMech":
          return 1;

        case "CHElec":
          return 2;

        case "CHMech":
          return 3;

        case "UKElec":
          return 4;

        case "UKMech":
          return 5;

        case "USElec":
          return 6;

        default:
          return 7;
      }
    }

    public void SearchForFavorites(int index = 0)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickFavoritesLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/favorite/favorite-takeoff");
      _contentSearchPage.ClickFavoritesFirstItem(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void DrilldownSearch()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow2Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow3Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow4Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow5Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchForFavoritesInGraphical(int index = 0)
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesFirstItem(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SelectAFavoritesList(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      _favoritesListsPage.WaitForTitleNameToBeVisible(favoritesListName);
      _favoritesListsPage.ClickTitleName(favoritesListName);
      _favoritesListsPage.DoubleClickTitleName(favoritesListName);
    }

    public void WaitForAllThreeSpinnersToBeInvisible()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void CommonStepsToClickItemToAFavoritesList(EstimateLineItemData searchItem)
    {
      _addItemsPage.WaitForCatalogNumberToBeVisible();
      _addItemsPage.ClickListAt(searchItem.CatalogNumber);
    }

    private void CommonStepsToSelectItemsToAFavoritesList(EstimateLineItemData searchItem)
    {
      _waitHelper.WaitUntilUrlContains("favorites");
      _favoritesListsPage.ClickAddItemsButton();
      _favoritesListsPage.WaitForClosePanelToBeVisible();
      _addItemsPage.WaitForBeginYourSearchIconToBeVisible();
      _addItemsPage.MoveToContentSourcesDropdownArrow();
      _addItemsPage.ClickContentSourcesDropdownArrow();
      _addItemsPage.WaitForContentSearchInputToBeClickable();
      _addItemsPage.SelectContentSource(searchItem.Source);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void NavigateToFavoritesHelper()
    {
      if (_favoritesListsPage.IsMyContentMenuIsCollapsed())
      {
        _favoritesListsPage.ClickMenuMyContent();
      }
      if (_favoritesListsPage.CheckForFavoritesLists())
      {
        _favoritesListsPage.WaitForFavoritesListsToBeDisplayed();
        _favoritesListsPage.ClickFavoritesListsLink();
        _favoritesListsPage.WaitForHeaderNameToBeVisible();
      }
      else
      {
        _favoritesListsPage.WaitForNewFavoritesMenuToBeDisplayed();
        _favoritesListsPage.ClickNewFavoritesListsLink();
      }
    }
  }
}
