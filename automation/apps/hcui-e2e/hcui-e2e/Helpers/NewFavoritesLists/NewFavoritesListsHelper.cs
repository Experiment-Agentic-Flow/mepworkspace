using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.NewFavoritesLists;
using System;
using System.Linq;
using Xunit;

namespace hcui_e2e.Helpers.NewFavoritesLists
{
  public class NewFavoritesListsHelper
  {
    private NewFavoritesListsPage _newFavoritesListsPage;

    public NewFavoritesListsHelper(NewFavoritesListsPage newFavoritesListsPage)
    {
      _newFavoritesListsPage = newFavoritesListsPage;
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

    #endregion Private Methods
  }
}
