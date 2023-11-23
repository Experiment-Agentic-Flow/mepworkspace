using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.Pages.Takeoff;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using System;
using System.Linq;
using System.Runtime.CompilerServices;
using Xunit;
using Xunit.Sdk;

namespace hcui_e2e.Helpers.NewFavoritesLists
{
  public class NewFavoritesListsHelper
  {
    private NewFavoritesListsPage _newFavoritesListsPage;
    private AddItemsToNewFavoritesListsPage _addItemsPage;
    private Spinners _spinner;

    public NewFavoritesListsHelper(AddItemsToNewFavoritesListsPage AddItemsPage,
      NewFavoritesListsPage newFavoritesListsPage,
      Spinners Spinner)

    {
      _addItemsPage = AddItemsPage;
      _newFavoritesListsPage = newFavoritesListsPage;
      _spinner = Spinner;
    }

    public void CommonMethodToCreateFavoriteList(string regionIndustry, ToastMessage deleteToastMessage, string favoriteListName, ToastMessage createToastMessage)
    {
      DeleteAllFavoritesLists(regionIndustry, deleteToastMessage);
      CreateFavoritesList(favoriteListName, createToastMessage);
      SelectAFavoritesList();
    }

    public void AddItemsToAFavoritesList(string regionIndustry, EstimateLineItemData searchItem)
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
        _addItemsPage.ClickCAListAt(searchItem.CatalogNumber);
      }
      else
      {
        CommonStepsToClickItemToAFavoritesList(searchItem);
      }

      CommonStepsToAddItemToAFavoritesList();
    }

    public void SelectAFavoritesList()
    {
      NavigateToFavoritesHelper();
      _newFavoritesListsPage.WaitForFavoriteListDescriptionToBeVisible();
      _newFavoritesListsPage.ClickTitleName();
    }

    public bool CheckFavoritesListCreated(string regionIndustry, string favoriteListName, string industry = "default")
    {
      if (industry == "default")
      {
        industry = GetDefaultIndustry(regionIndustry);
      }

      _newFavoritesListsPage.ClickTitleName();

      try
      {
        Assert.Equal(_newFavoritesListsPage.NameDisplayedValue(), favoriteListName);

        if (industry == "Electrical")
        {
          Assert.Equal(_newFavoritesListsPage.ElectricalIndustryDisplayed(), industry);
        }
        else
        {
          Assert.Equal(_newFavoritesListsPage.MechanicalIndustryDisplayed(), industry);
        }

        return true;
      }
      catch (System.Exception)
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

    public void CreateFavoritesList(string favoriteListName, ToastMessage toastMessage)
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

    public void DeleteAllFavoritesLists(string regionIndustry, ToastMessage toastMessage)
    {
      NavigateToFavoritesHelper();

      if (IsElectricalRegion(regionIndustry))
      {
        _newFavoritesListsPage.ClickElectricalFavoritesTab();
      }
      else
      {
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

    #region Private Methods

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

    private void CommonStepsToClickItemToAFavoritesList(EstimateLineItemData searchItem)
    {
      _addItemsPage.WaitForCatalogNumberToBeVisible();
      _addItemsPage.ClickListAt(searchItem.CatalogNumber);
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

    #endregion Private Methods
  }
}
