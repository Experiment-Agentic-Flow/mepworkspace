using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.Takeoff;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Xunit;

namespace hcui_e2e.Helpers.FavoritesLists
{
  public class FavoritesListsHelper
  {
    private AddItemsPage _addItemsPage;
    private FavoritesListsPage _favoritesListsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public FavoritesListsHelper(AddItemsPage addItemsPage, FavoritesListsPage favoritesListsPage, Spinners spinner, WaitHelper waitHelper)
    {
      _addItemsPage = addItemsPage;
      _favoritesListsPage = favoritesListsPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void AddItemsToAFavoritesList(string regionIndustry, EstimateLineItemData searchItem)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      _addItemsPage.EnterItemSearchText(searchItem.SearchString);
      _addItemsPage.ClickSearchButton();
      WaitForAllThreeSpinnersToBeInvisible();

      if (regionIndustry == "USElec")
      {
        _spinner.WaitForTinyBlueSpinnerToBeInvisible();
        _addItemsPage.WaitForUSCatalogNumberToBeVisible();
        _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
        _addItemsPage.ClickUSListAt(searchItem.CatalogNumber);
        WaitForAllThreeSpinnersToBeInvisible();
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
      WaitForAllThreeSpinnersToBeInvisible();
      _addItemsPage.EnterItemSearchText(searchItem.SearchString);
      _addItemsPage.ClickSearchButton();
      _addItemsPage.WaitForAssemblyDescriptionToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();
      _addItemsPage.ClickAssemblyAt(searchItem.SearchString);
      WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsToAddItemToAFavoritesList();
    }

    public void AddItemToFavoritesFromItemLibrary(EstimateLineItemData searchItem)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      WaitForAllThreeSpinnersToBeInvisible();
      _addItemsPage.ClickFirstItemListFolder();
      CommonStepsToClickItemToAFavoritesList(searchItem);
      CommonStepsToAddItemToAFavoritesList();
    }

    public void AddItemToFavoritesFromTradeService(EstimateLineItemData searchItem)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      WaitForAllThreeSpinnersToBeInvisible();
      _addItemsPage.EnterItemSearchText(searchItem.CatalogNumber);
      _addItemsPage.ClickSearchButton();
      _addItemsPage.WaitForItemDescriptionToBeVisible();
      _addItemsPage.WaitForCatalogNumberToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();
      _addItemsPage.ClickItemAt(searchItem.SearchString);
      WaitForAllThreeSpinnersToBeInvisible();
      CommonStepsToAddItemToAFavoritesList();
    }

    public void CancelCreateFavoritesList(string regionIndustry, string FavoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickCreateListButton();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      _favoritesListsPage.EnterName(FavoritesListName);

      if (regionIndustry == "CHMech" || regionIndustry == "CHElec")
      {
        _favoritesListsPage.SelectContentLanguage("French (Switzerland)");
      }

      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickCancelButton();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
    }

    public void CancelDeleteAFavoritesList(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      var count = _favoritesListsPage.CountNameDisplayed();
      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(_favoritesListsPage.NameDisplayedValue(), favoritesListName);
          _favoritesListsPage.ClickDeleteFavouriteListButton();
          _favoritesListsPage.ClickCancelButton();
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
      WaitForAllThreeSpinnersToBeInvisible();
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
      WaitForAllThreeSpinnersToBeInvisible();

      try
      {
        Assert.Equal(_favoritesListsPage.NameDisplayedValue(), favoritesListName);
        Assert.Equal(_favoritesListsPage.IndustryDisplayed(), industry);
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
      WaitForAllThreeSpinnersToBeInvisible();
      var count = _favoritesListsPage.CountNameDisplayed();
      bool listDeleted = true;
      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          if (_favoritesListsPage.IsDeleteFavouriteListButtonEnabled())
          {
            _favoritesListsPage.ClickDeleteFavouriteListButton();
            _favoritesListsPage.ClickModalSubmit();
            i--;
            count--;
            listDeleted = false;
          }
          else
          {
            throw new System.Exception();
          }
        }
        catch (System.Exception)
        {
          continue;
        }
      }
      return listDeleted;
    }

    public bool CheckFavoritesListEdited(string favoritesListNameEdited)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      bool listEdited = false;
      _favoritesListsPage.WaitForEditedTitleNameToBeVisible(favoritesListNameEdited);
      _favoritesListsPage.ClickEditedTitleName(favoritesListNameEdited);
      WaitForAllThreeSpinnersToBeInvisible();
      try
      {
        Assert.Equal(_favoritesListsPage.NameDisplayedValue(), favoritesListNameEdited);
        listEdited = true;
      }
      catch (System.Exception)
      {
        listEdited = false;
      }
      return listEdited;
    }

    public bool CheckFavoritesListNotCreated(string regionIndustry, string favoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
      var count = _favoritesListsPage.CountNameDisplayed();
      WaitForAllThreeSpinnersToBeInvisible();

      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(_favoritesListsPage.NameDisplayedAt(i), favoritesListName);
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
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
      var count = _favoritesListsPage.CountNameDisplayed();
      WaitForAllThreeSpinnersToBeInvisible();

      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(_favoritesListsPage.NameDisplayedAt(i), favoritesListName);
          return true;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
      return false;
    }

    public void CommonMethodToCreateFavoriteList(string regionIndustry, string FavoritesListName)
    {
      DeleteAllFavoritesLists();
      WaitForAllThreeSpinnersToBeInvisible();
      CreateFavoritesList(regionIndustry, FavoritesListName);
      WaitForAllThreeSpinnersToBeInvisible();
      SelectAFavoritesList(FavoritesListName);
      WaitForAllThreeSpinnersToBeInvisible();
    }

    public void CommonStepsToAddItemToAFavoritesList()
    {
      _addItemsPage.WaitForAddToListButtonDisabledToBeInvisible();
      WaitForAllThreeSpinnersToBeInvisible();
      _addItemsPage.ClickAddToListButton();
      _addItemsPage.WaitForToastMessageToBeVisible();
      _addItemsPage.WaitForToastMessageToNotBeVisible();
      _addItemsPage.clickCloseIcon();
      WaitForAllThreeSpinnersToBeInvisible();
    }

    public void CreateFavoritesList(string regionIndustry, string FavoritesListName, string industry = "notspecified")
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickCreateListButton();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      _favoritesListsPage.EnterName(FavoritesListName);

      if (regionIndustry == "CHMech" || regionIndustry == "CHElec")
      {
        _favoritesListsPage.SelectContentLanguage("French (Switzerland)");
      }

      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickCreateButton();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
    }

    public void CreateFavoritesListWithDuplicateName(string regionIndustry, string FavoritesListName, string industry = "notspecified")
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickCreateListButton();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      _favoritesListsPage.EnterName(FavoritesListName);

      if (regionIndustry == "CHMech" || regionIndustry == "CHElec")
      {
        _favoritesListsPage.SelectContentLanguage("French (Switzerland)");
      }
    }

    public void DeleteAllFavoritesLists()
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      var count = _favoritesListsPage.CountNameDisplayed();
      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.WaitForNameToExist();
        _favoritesListsPage.ClickNameDisplayed(i);
        WaitForAllThreeSpinnersToBeInvisible();

        try
        {
          if (_favoritesListsPage.IsDeleteFavouriteListButtonEnabled())
          {
            _favoritesListsPage.ClickDeleteFavouriteListButton();
            WaitForAllThreeSpinnersToBeInvisible();
            _favoritesListsPage.WaitForCancelButtonToBeVisible();
            _favoritesListsPage.ClickModalSubmit();
            WaitForAllThreeSpinnersToBeInvisible();
            _favoritesListsPage.WaitForCancelButtonToBeInvisible();
            _favoritesListsPage.WaitForHeaderNameToBeVisible();
            _favoritesListsPage.WaitForFavoritesListsToBeVisible();
            WaitForAllThreeSpinnersToBeInvisible();
            i--;

            count--;
          }
          else
          {
            throw new System.Exception();
          }
        }
        catch (System.Exception)
        {
          continue;
        }
      }
    }

    public void DeleteItemsFromAFavoritesList(string regionIndustry)
    {
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitCatalogNumberExists();
      _favoritesListsPage.ClickFavoriteItemAt(0);
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickDeleteFavouriteItemButton();
      WaitForAllThreeSpinnersToBeInvisible();
    }

    public void EditAFavoritesList(string favoritesListName, string favoritesListNameEdited)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForTitleNameToBeVisible(favoritesListName);
      _favoritesListsPage.ClickTitleName(favoritesListName);
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickEditButton();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClearName();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.EnterName(favoritesListNameEdited);
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickSaveButton();
      WaitForAllThreeSpinnersToBeInvisible();
      NavigateToFavoritesHelper();
      _favoritesListsPage.WaitForEditedTitleNameToBeVisible(favoritesListNameEdited);
    }

    public void EditsAFavoritesListNameAndDoesNotSave(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      var count = _favoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < count; i++)
      {
        _favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(_favoritesListsPage.NameDisplayedValue(), favoritesListName);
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

    public void SelectAFavoritesList(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForTitleNameToBeVisible(favoritesListName);
      _favoritesListsPage.ClickTitleName(favoritesListName);
      _favoritesListsPage.DoubleClickTitleName(favoritesListName);
      WaitForAllThreeSpinnersToBeInvisible();
      _waitHelper.PowerNap("large");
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
      WaitForAllThreeSpinnersToBeInvisible();
      _addItemsPage.ClickListAt(searchItem.CatalogNumber);
      WaitForAllThreeSpinnersToBeInvisible();
    }

    private void CommonStepsToSelectItemsToAFavoritesList(EstimateLineItemData searchItem)
    {
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickAddItemsButton();
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForClosePanelToBeVisible();
      _addItemsPage.WaitForBeginYourSearchIconToBeVisible();
      _addItemsPage.WaitForContentSourcesToBeVisible();
      _waitHelper.WaitUntilUrlContains("favorites");
      _waitHelper.WaitUntilUrlContains("mycontent/favorites/");
      _waitHelper.PowerNap("large");
      _addItemsPage.ClickContentSourcesDropdownArrow();
      WaitForAllThreeSpinnersToBeInvisible();
      _addItemsPage.WaitForContentSearchInputToBeClickable();
      _addItemsPage.SelectContentSource(searchItem.ItemSource);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void NavigateToFavoritesHelper()
    {
      WaitForAllThreeSpinnersToBeInvisible();
      if (_favoritesListsPage.IsMyContentMenuIsCollapsed())
      {
        _favoritesListsPage.WaitForMyContentToBeVisible();
        WaitForAllThreeSpinnersToBeInvisible();
        _favoritesListsPage.ClickMenuMyContent();
        WaitForAllThreeSpinnersToBeInvisible();
      }
      _favoritesListsPage.ClickItemLibraryLink();
      WaitForAllThreeSpinnersToBeInvisible();
      _waitHelper.WaitUntilUrlContains("mycontent");
      _favoritesListsPage.WaitForMyContentToBeVisible();
      _favoritesListsPage.WaitForFavoritesListsToBeDisplayed();
      _favoritesListsPage.ClickFavoritesListsLink();
      _waitHelper.WaitUntilUrlContains("favorites");
      WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.WaitForHeaderNameToBeVisible();
    }
  }
}
