using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using System;
using System.Linq;
using Xunit;

namespace hcui_e2e.Helpers.NewFavoritesLists
{
  public class NewFavoritesListsHelper
  {
    private AddItemsToNewFavoritesListsPage _addItemsPage;
    private NewFavoritesListsPage _newFavoritesListsPage;
    private Spinners _spinner;

    public NewFavoritesListsHelper(
      AddItemsToNewFavoritesListsPage AddItemsPage,
      NewFavoritesListsPage newFavoritesListsPage,
      Spinners Spinner
      )

    {
      _addItemsPage = AddItemsPage;
      _newFavoritesListsPage = newFavoritesListsPage;
      _spinner = Spinner;
    }

    public void EditAFavoritesList(string favoritesListNameEdited, Common.ToastMessage toastMessage)
    {
      _newFavoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
      _newFavoritesListsPage.WaitForFavoriteListNameToBeVisible();
      _newFavoritesListsPage.ClickTitleName();
      _newFavoritesListsPage.WaitForEditButtonToBeVisible();
      _newFavoritesListsPage.ClickEditButton();
      _newFavoritesListsPage.WaitForEditButtonToBeInvisible();
      _newFavoritesListsPage.RenameListName(favoritesListNameEdited);
      _newFavoritesListsPage.ClickCreateListButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addItemsPage.WaitForToastMessageToBeVisible();
      _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
      _addItemsPage.WaitForToastMessageToNotBeVisible();
    }

    //7th
    public void CheckFavoritesListIsEdited(Common.ToastMessage toastMessage, string favoritesListNameEdited)
    {
      _addItemsPage.WaitForToastMessageToBeVisible();
      _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
      _addItemsPage.WaitForToastMessageToNotBeVisible();
    }

    //public bool CheckFavoritesListEdited(ToastMessage toastMessage,string favoritesListNameEdited)
    //{
    //  _addItemsPage.WaitForToastMessageToBeVisible();
    //  _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
    //  _addItemsPage.WaitForToastMessageToNotBeVisible();
    //  _favoritesListsPage.WaitForEditedTitleNameToBeVisible(favoritesListNameEdited);
    //  _favoritesListsPage.ClickEditedTitleName(favoritesListNameEdited);

    //  try
    //  {
    //    Assert.Equal(favoritesListNameEdited, _favoritesListsPage.NameDisplayedValue());
    //    listEdited = true;
    //  }
    //  catch (System.Exception)
    //  {
    //    listEdited = false;
    //  }
    //  return listEdited;
    //}

    public void AddItemsToAFavoritesList(string regionIndustry, EstimateLineItemData searchItem, Common.ToastMessage toastMessage)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      _addItemsPage.EnterItemSearchText(searchItem.CatalogNumber);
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
        _addItemsPage.ClickCAListAt(searchItem.CatalogNumber);
      }
      else
      {
        CommonStepsToClickItemToAFavoritesList(searchItem);
      }

      CommonStepsToAddItemToAFavoritesList(toastMessage);
    }

    public void AddItemToFavoritesFromItemLibrary(EstimateLineItemData searchItem, Common.ToastMessage toastMessage)
    {
      CommonStepsToSelectItemsToAFavoritesList(searchItem);
      _addItemsPage.ClickFirstItemListFolder();
      CommonStepsToClickItemToAFavoritesList(searchItem);
      CommonStepsToAddItemToAFavoritesList(toastMessage);
    }

    public bool CheckFavoritesListCreated(string regionIndustry, string favoriteListName, string industry = "default")
    {
      if (industry == "default")
      {
        industry = GetDefaultIndustry(regionIndustry);
      }

      _newFavoritesListsPage.ClickTitleName();
      _newFavoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();

      try
      {
        Assert.Equal(favoriteListName, _newFavoritesListsPage.NameDisplayedValue());

        if (industry == "Electrical")
        {
          Assert.Equal(industry, _newFavoritesListsPage.ElectricalIndustryDisplayed());
        }
        else
        {
          Assert.Equal(industry, _newFavoritesListsPage.MechanicalIndustryDisplayed());
        }

        return true;
      }
      catch (System.Exception)
      {
        return false;
      }
    }

    public bool CheckFavoritesListCreated(string regionIndustry, string favoriteListName, int nestedListIndex, string industry = "default")
    {
      if (nestedListIndex == 0)
      {
        _newFavoritesListsPage.ClickTitleName();
        _newFavoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
        Assert.Equal(favoriteListName, _newFavoritesListsPage.NameDisplayedValue());
      }
      else
      {
        _newFavoritesListsPage.ClickNameDisplayed(nestedListIndex);
        Assert.Equal(favoriteListName, _newFavoritesListsPage.NestedFavoriteNameDisplayed());
      }

      if (industry == "default")
      {
        industry = GetDefaultIndustry(regionIndustry);
      }

      try
      {
        if (industry == "Electrical")
        {
          Assert.Equal(industry, _newFavoritesListsPage.ElectricalIndustryDisplayed());
        }
        else
        {
          Assert.Equal(industry, _newFavoritesListsPage.MechanicalIndustryDisplayed());
        }

        return true;
      }
      catch
      {
        return false;
      }
    }

    public bool CheckFavoritesListDeleted(NewFavoritesDataModel newFavoritesDataModel)
    {
      NavigateToFavoritesHelper();

      int count = _newFavoritesListsPage.CountNameDisplayed();

      bool listDeleted = count == 0;

      if (!listDeleted)
      {
        return listDeleted;
      }

      Assert.Equal(newFavoritesDataModel.NoDataMessage, _newFavoritesListsPage.ReturnTextForNoData());

      return listDeleted;
    }

    public void CommonMethodToCreateFavoriteList(string regionIndustry, Common.ToastMessage deleteToastMessage, string favoriteListName, Common.ToastMessage createToastMessage)
    {
      DeleteAllFavoritesLists(regionIndustry, deleteToastMessage);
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
      _addItemsPage.clickCloseIcon();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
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

        _newFavoritesListsPage.WaitForGreenToastMessageToBeVisible();

        _newFavoritesListsPage.VerifyGreenToastMessage(toastMessage.Message);
      }
    }

    public void DeleteAllFavoritesLists(string regionIndustry, Common.ToastMessage toastMessage)
    {
      NavigateToFavoritesHelper();

      if (IsElectricalRegion(regionIndustry))
      {
        _spinner.WaitForTinyBlueSpinnerToBeInvisible();
        _newFavoritesListsPage.ClickElectricalFavoritesTab();
      }
      else
      {
        _spinner.WaitForTinyBlueSpinnerToBeInvisible();
        _newFavoritesListsPage.ClickMechanicalFavoritesTab();
      }
      int numberOfFavoriteLists = _newFavoritesListsPage.CountNameDisplayed();

      for (int i = 0; i < numberOfFavoriteLists; i++)
      {
        try
        {
          _newFavoritesListsPage.ClickNameDisplayed(i);
          _newFavoritesListsPage.ClickDeleteListButton();
          _newFavoritesListsPage.WaitForCancelButtonToBeVisible();
          _newFavoritesListsPage.ClickModalSubmit();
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

    public void SelectAFavoritesList()
    {
      NavigateToFavoritesHelper();
      _newFavoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
      _newFavoritesListsPage.ClickTitleName();
    }

    #region Private Methods

    private void CommonStepsToClickItemToAFavoritesList(EstimateLineItemData searchItem)
    {
      _addItemsPage.WaitForCatalogNumberToBeVisible();
      _addItemsPage.ClickListAt(searchItem.CatalogNumber);
    }

    private void CommonStepsToSelectItemsToAFavoritesList(EstimateLineItemData searchItem)
    {
      _addItemsPage.ClickAddItemsButton();
      _addItemsPage.WaitForClosePanelToBeVisible();
      _addItemsPage.WaitForBeginYourSearchIconToBeVisible();
      _addItemsPage.MoveToContentSourcesDropdownArrow();
      _addItemsPage.ClickContentSourcesDropdownArrow();
      _addItemsPage.WaitForContentSearchInputToBeClickable();
      _addItemsPage.SelectContentSource(searchItem.ItemSource);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private string GetDefaultIndustry(string regionIndustry)
    {
      switch (regionIndustry)
      {
        case "CAMech":
        case "USMech":
        case "UKMech":
          return "Mechanical";

        default:
          return "Electrical";
      }
    }

    private bool IsElectricalRegion(string regionIndustry)
    {
      string[] electricalRegions = { "USElec", "UKElec", "CAElec" };
      return electricalRegions.Contains(regionIndustry);
    }

    private void NavigateToFavoritesHelper()
    {
      if (_newFavoritesListsPage.IsMyContentMenuIsCollapsed())
      {
        _newFavoritesListsPage.ClickMenuMyContent();
      }

      _newFavoritesListsPage.WaitForFavoritesMenuToBeDisplayed();
      _newFavoritesListsPage.ClickFavoritesListsLink();
    }

    #endregion Private Methods
  }
}
