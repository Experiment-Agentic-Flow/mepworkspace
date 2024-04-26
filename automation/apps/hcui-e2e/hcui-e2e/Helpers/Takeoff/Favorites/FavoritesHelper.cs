using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using System;
using Xunit;

namespace hcui_e2e.Helpers.Takeoff.favoritesHelper
{
  public class FavoritesHelper
  {
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private AddItemsToFavoritesListsPage _addItemsPage;
    private FavoritesListsPage _newFavoritesListsPage;

    public FavoritesHelper(
      AddItemsToFavoritesListsPage AddItemsPage,
      FavoritesListsPage newFavoritesListsPage,
       ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _addItemsPage = AddItemsPage;
      _newFavoritesListsPage = newFavoritesListsPage;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void SearchForFavorites(int index = 1)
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

    public void SearchForFavoritesInGraphical(int index = 1)
    {
      //_waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesLink();
      //_waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesFirstItem(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void WaitForAllThreeSpinnersToBeInvisible()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void AddItemsToAFavoritesList(EstimateLineItemData searchItem, Common.ToastMessage toastMessage, bool assemblyItem = false)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      string searchValue = assemblyItem ? searchItem.SearchString : searchItem.CatalogNumber;
      _addItemsPage.EnterItemSearchText(searchValue);
      _addItemsPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addItemsPage.ClickGrid(searchItem.ItemDescription);
      CommonStepsToAddItemToAFavoritesList(toastMessage);
    }

    public void AddItemToFavoritesFromItemLibrary(EstimateLineItemData searchItem, Common.ToastMessage toastMessage)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      _addItemsPage.ClickFirstItemListFolder();
      CommonStepsToClickItemToAFavoritesList(searchItem);
      CommonStepsToAddItemToAFavoritesList(toastMessage);
    }

    public bool CheckFavoriteItemListIsDeleted(FavoritesDataModel newFavoritesDataModel)
    {
      _addItemsPage.WaitForInfographicMessageToBeVisible();

      int count = _addItemsPage.CountFavoriteItemListDisplayed();

      bool listDeleted = count == 0;

      if (!listDeleted)
      {
        return listDeleted;
      }

      Assert.Equal(newFavoritesDataModel.NoDataMessage, _addItemsPage.ReturnTextForNoData());

      return listDeleted;
    }

    public bool CheckFavoritesListCreated(string favoriteListName, bool nestedList = false)
    {
      try
      {
        if (nestedList)
        {
          ClickNestedNameDisplayedAndAssert(favoriteListName);
        }
        else
        {
          ClickNameDisplayedAndAssert(favoriteListName);
        }

        return true;
      }
      catch (Exception ex)
      {
        Console.WriteLine("An error occurred: " + ex.Message);
        return false;
      }
    }

    private void ClickNameDisplayedAndAssert(string favoriteListName)
    {
      _newFavoritesListsPage.ClickNameDisplayed();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _newFavoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
      Assert.Equal(favoriteListName, _newFavoritesListsPage.NameDisplayedValue());
    }

    private void ClickNestedNameDisplayedAndAssert(string favoriteListName)
    {
      _newFavoritesListsPage.ClickNestedNameDisplayed();
      Assert.Equal(favoriteListName, _newFavoritesListsPage.NestedFavoriteNameDisplayed());
    }

    public void CheckFavoritesListDeleted()
    {
      _newFavoritesListsPage.WaitForGreenToastMessageToBeInvisible();

      int count = _newFavoritesListsPage.CountNameDisplayed();

      Assert.Equal(0, count);
    }

    public void CommonMethodToCreateFavoriteList(Common.ToastMessage deleteToastMessage, string favoriteListName, Common.ToastMessage createToastMessage)
    {
      DeleteAllLists(deleteToastMessage);
      CreateList(favoriteListName, createToastMessage);
      SelectAFavoritesList();
    }

    public void CommonStepsToAddItemToAFavoritesList(Common.ToastMessage toastMessage)
    {
      _addItemsPage.WaitForAddToListButtonDisabledToBeInvisible();
      _addItemsPage.ClickAddToListButton();
      _addItemsPage.WaitForToastMessageToBeVisible();
      _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
      _addItemsPage.WaitForToastMessageToNotBeVisible();
      _addItemsPage.ClickCloseIcon();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void AddItemToFavoritesFromTradeService(EstimateLineItemData searchItem)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      _addItemsPage.EnterItemSearchText(searchItem.CatalogNumber);
      _addItemsPage.ClickSearchButton();
      _addItemsPage.WaitForItemDescriptionToBeVisible();
      _addItemsPage.ClickItemAt(searchItem.SearchString);
      CommonStepsToAddItemToAFavoritesList();
    }

    public void CommonStepsToAddItemToAFavoritesList()
    {
      _addItemsPage.WaitForAddToListButtonDisabledToBeInvisible();
      _addItemsPage.ClickAddToListButton();
      _addItemsPage.WaitForToastMessageToBeVisible();
      _addItemsPage.WaitForToastMessageToNotBeVisible();
      _addItemsPage.ClickCloseIcon();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToDeleteAnItem(Common.ToastMessage toastMessage)
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addItemsPage.ClickFavoriteListItemRow();
      _addItemsPage.ClickDeleteButton();
      _addItemsPage.WaitForCancelButtonToBeVisible();
      _addItemsPage.ClickModalSubmitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void CreateList(string favoriteListName, Common.ToastMessage toastMessage)
    {
      _newFavoritesListsPage.ClickAddListButton();

      _newFavoritesListsPage.WaitForInputTextBoxToBeVisible();

      _newFavoritesListsPage.EnterListName(favoriteListName);

      if (_newFavoritesListsPage.IsCreateListButtonEnabled())
      {
        _newFavoritesListsPage.ClickCreateListButton();

        _spinner.WaitForTinyBlueSpinnerToBeInvisible();

        _newFavoritesListsPage.WaitForGreenToastMessageToBeVisible();

        _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
      }
    }

    public void DeleteAllLists(Common.ToastMessage toastMessage)
    {
      int numberOfLists = _newFavoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < numberOfLists; i++)
      {
        try
        {
          _newFavoritesListsPage.ClickNameDisplayed(i);
          _newFavoritesListsPage.ClickDeleteListButton();
          _newFavoritesListsPage.WaitForCancelButtonToBeVisible();
          _newFavoritesListsPage.ClickModalSubmit();
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
          _newFavoritesListsPage.WaitForGreenToastMessageToBeVisible();
          _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
          _newFavoritesListsPage.WaitForCancelButtonToBeInvisible();
          i--;
          numberOfLists--;
        }
        catch
        {
          continue;
        }
      }
    }

    public void MoveAList(Common.ToastMessage toastMessage)
    {
      _waitHelper.PowerNap("large");
      _newFavoritesListsPage.DragAndDropFavoriteList();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _newFavoritesListsPage.WaitForGreenToastMessageToBeVisible();
      _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void EditAFavoritesList(string favoritesListNameEdited, Common.ToastMessage toastMessage)
    {
      _newFavoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
      _newFavoritesListsPage.WaitForFavoriteListNameToBeVisible();
      _newFavoritesListsPage.ClickTitleName();
      _newFavoritesListsPage.WaitForEditButtonToBeVisible();
      _newFavoritesListsPage.ClickEditButton();
      _newFavoritesListsPage.WaitForCancelNewListButtonToBeVisible();
      _newFavoritesListsPage.WaitForCreateButtonToBeVisible();
      _waitHelper.PowerNap("medium");
      _newFavoritesListsPage.RenameListName(favoritesListNameEdited);
      _newFavoritesListsPage.ClickCreateListButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _newFavoritesListsPage.WaitForGreenToastMessageToBeVisible();
      _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void SelectAFavoritesList()
    {
      _newFavoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
      _newFavoritesListsPage.ClickTitleName();
    }

    #region Private Methods

    private void CommonStepsToClickItemToAFavoritesList(EstimateLineItemData searchItem)
    {
      _addItemsPage.WaitForCatalogNumberToBeVisible();
      _addItemsPage.ClickGrid(searchItem.ItemDescription);
    }

    private void CommonStepsToSelectItemsToAFavoritesList(EstimateLineItemData searchItem)
    {
      _addItemsPage.ClickAddItemsButton();
      _addItemsPage.WaitForClosePanelToBeVisible();
      _addItemsPage.WaitForBeginYourSearchIconToBeVisible();
      _addItemsPage.MoveToContentSourcesDropdownArrow();
      _addItemsPage.ClickContentSourcesDropdownArrow();
      _addItemsPage.WaitForContentSearchInputToBeClickable();
      _addItemsPage.SelectContentSource(searchItem.Source);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    #endregion Private Methods
  }
}
