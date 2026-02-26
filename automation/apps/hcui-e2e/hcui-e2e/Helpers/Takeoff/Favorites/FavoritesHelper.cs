using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using System;
using System.Collections.Generic;
using Xunit;

namespace hcui_e2e.Helpers.Takeoff.favoritesHelper
{
  public class FavoritesHelper
  {
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private AddItemsToFavoritesListsPage _addItemsPage;
    private FavoritesListsPage _favoritesListsPage;

    public FavoritesHelper(
      AddItemsToFavoritesListsPage AddItemsPage,
      FavoritesListsPage newFavoritesListsPage,
       ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _addItemsPage = AddItemsPage;
      _favoritesListsPage = newFavoritesListsPage;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void SearchForFavorites(int index = 2)
    {
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _contentSearchPage.ClickFavoritesLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _contentSearchPage.ClickFavoritesFirstItem(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void DrilldownSearch()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.Click3RowDrilldown();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.Click4RowDrilldown();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.Click5RowDrilldown();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.Click6RowDrilldown();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchForFavoritesInGraphical(int index = 2)
    {
      _contentSearchPage.ClickFavoritesLink();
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

    public void AddItemToFavoritesFromItemLibrary(EstimateLineItemData searchItem, Common.ToastMessage toastMessage, bool addMoreItems = false)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);

      _addItemsPage.ClickFirstItemListFolder();

      CommonStepsToClickItemToAFavoritesList(searchItem);

      if (addMoreItems == false)
      {
        CommonStepsToAddItemToAFavoritesList(toastMessage);
      }
    }

    public bool CheckFavoriteItemListIsDeleted()
    {
      _addItemsPage.WaitForInfographicMessageToBeVisible();

      int count = _addItemsPage.CountFavoriteItemListDisplayed();

      bool listDeleted = count == 0;

      if (!listDeleted)
      {
        return listDeleted;
      }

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
      _favoritesListsPage.ClickNameDisplayed();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _favoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
      Assert.Equal(favoriteListName, _favoritesListsPage.NameDisplayedValue());
    }

    private void ClickNestedNameDisplayedAndAssert(string favoriteListName)
    {
      _favoritesListsPage.ClickNestedNameDisplayed();
      Assert.Equal(favoriteListName, _favoritesListsPage.NestedFavoriteNameDisplayed());
    }

    public void CheckFavoritesListDeleted()
    {
      _favoritesListsPage.WaitForGreenToastMessageToBeInvisible();

      int count = _favoritesListsPage.CountNameDisplayed();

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
      _favoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
      _addItemsPage.WaitForToastMessageToNotBeVisible();
      _addItemsPage.ClickCloseIcon();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToAddItemsToAFavoritesList(List<string> itemDescriptions, Common.ToastMessage toastMessage)
    {
      foreach (var itemDescription in itemDescriptions)
      {
        // Wait for the "Add to List" button to be enabled (or not visible if disabled)
        _addItemsPage.WaitForAddToListButtonDisabledToBeInvisible();

        // If an item description is provided, click on the grid item
        if (!string.IsNullOrEmpty(itemDescription))
        {
          _addItemsPage.ClickGrid(itemDescription);
        }

        // Click the "Add to List" button
        _addItemsPage.ClickAddToListButton();

        // Wait for the toast message to appear and verify it
        _addItemsPage.WaitForToastMessageToBeVisible();
        _favoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);

        // Wait for the toast message to disappear
        _addItemsPage.WaitForToastMessageToNotBeVisible();
      }

      // Close the panel after adding all items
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
      _favoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void CreateList(string favoriteListName, Common.ToastMessage toastMessage)
    {
      _favoritesListsPage.ClickAddListButton();

      _favoritesListsPage.WaitForInputTextBoxToBeVisible();

      //added for empty list name, happens only when the entire suite of a feature is run
      _waitHelper.PowerNap("small");

      if (_favoritesListsPage.IsInputTextboxEnabled())
      {
        _favoritesListsPage.IsDeleteButtonEnabled();

        _favoritesListsPage.EnterListName(favoriteListName);
      }
      _favoritesListsPage.IsDeleteListItemButtonEnabled();

      _favoritesListsPage.ClickAddTopLevelList();

      if (_favoritesListsPage.IsCreateListButtonEnabled())
      {
        _favoritesListsPage.ClickCreateListButton();

        _spinner.WaitForTinyBlueSpinnerToBeInvisible();

        _favoritesListsPage.WaitForGreenToastMessageToBeVisible();

        _favoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);

        _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      }
    }

    public void DeleteAllLists(Common.ToastMessage toastMessage)
    {
      int numberOfLists = _favoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < numberOfLists; i++)
      {
        try
        {
          _favoritesListsPage.ClickNameDisplayed(i);
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
          _favoritesListsPage.ClickDeleteListButton();
          _favoritesListsPage.WaitForCancelButtonToBeVisible();
          _favoritesListsPage.ClickModalSubmit();
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
          _favoritesListsPage.WaitForGreenToastMessageToBeVisible();
          _favoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
          _favoritesListsPage.WaitForCancelButtonToBeInvisible();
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
      _favoritesListsPage.DragAndDropFavoriteList();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _favoritesListsPage.WaitForGreenToastMessageToBeVisible();
      _favoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void EditAFavoritesList(string favoritesListNameEdited, Common.ToastMessage toastMessage)
    {
      _favoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
      _favoritesListsPage.WaitForFavoriteListNameToBeVisible();
      _favoritesListsPage.ClickTitleName();
      _favoritesListsPage.WaitForEditButtonToBeVisible();
      _favoritesListsPage.ClickEditButton();
      _favoritesListsPage.WaitForCancelNewListButtonToBeVisible();
      _favoritesListsPage.WaitForCreateButtonToBeVisible();
      _waitHelper.PowerNap("medium");
      _favoritesListsPage.RenameListName(favoritesListNameEdited);
      _favoritesListsPage.ClickCreateListButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _favoritesListsPage.WaitForGreenToastMessageToBeVisible();
      _favoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void SelectAFavoritesList()
    {
      _favoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
      _favoritesListsPage.ClickTitleName();
    }

    #region Private Methods

    private void CommonStepsToClickItemToAFavoritesList(EstimateLineItemData searchItem)
    {
      _addItemsPage.WaitForCatalogNumberToBeVisible();
      _addItemsPage.ClickGrid(searchItem.ItemDescription);
    }

    private void CommonStepsToAssemblyLibraryToAFavoritesList(EstimateLineItemData searchItem)
    {
      _addItemsPage.WaitForAssemblyDescriptionToBeVisible();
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
