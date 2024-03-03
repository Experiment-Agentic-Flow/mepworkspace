using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using System;
using Xunit;

namespace hcui_e2e.Helpers.NewFavoritesLists
{
  public class NewFavoritesListsHelper
  {
    private AddItemsToNewFavoritesListsPage _addItemsPage;
    private NewFavoritesListsPage _newFavoritesListsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public NewFavoritesListsHelper(
      AddItemsToNewFavoritesListsPage AddItemsPage,
      NewFavoritesListsPage newFavoritesListsPage,
      Spinners Spinner, WaitHelper waitHelper
      )

    {
      _addItemsPage = AddItemsPage;
      _newFavoritesListsPage = newFavoritesListsPage;
      _spinner = Spinner;
      _waitHelper = waitHelper;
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

    public bool CheckFavoriteItemListIsDeleted(NewFavoritesDataModel newFavoritesDataModel)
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
      DeleteAllFavoritesLists(deleteToastMessage);
      CreateFavoritesList(favoriteListName, createToastMessage);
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

    public void CreateFavoritesList(string favoriteListName, Common.ToastMessage toastMessage)
    {
      _newFavoritesListsPage.ClickAddListButton();

      _newFavoritesListsPage.WaitForFavoritesNameInputToBeVisible();

      _newFavoritesListsPage.EnterFavoriteListName(favoriteListName);

      if (_newFavoritesListsPage.IsCreateListButtonEnabled())
      {
        _newFavoritesListsPage.ClickCreateListButton();

        _spinner.WaitForTinyBlueSpinnerToBeInvisible();

        _newFavoritesListsPage.WaitForGreenToastMessageToBeVisible();

        _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
      }
    }

    public void DeleteAllFavoritesLists(Common.ToastMessage toastMessage)
    {
      int numberOfFavoriteLists = _newFavoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < numberOfFavoriteLists; i++)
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
          _newFavoritesListsPage.WaitForFavoritesListsToBeVisible();
          i--;
          numberOfFavoriteLists--;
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
