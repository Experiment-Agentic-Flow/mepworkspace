using hcui_e2e.Helpers.Takeoff;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.Takeoff;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using Newtonsoft.Json;
using OpenQA.Selenium;
using Shouldly;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Helpers.FavoritesLists
{
  [Binding]
  public class FavoritesListsHelper
  {
    WebDriverManager _webDriverManager;
    WaitHelper waitHelper;
    private ScenarioContext _scenarioContext;
    FavoritesListsPage favoritesListsPage;
    AddItemsPage addItemsPage;
    public string ScenarioRegionIndustry;

    public FavoritesListsHelper(WebDriverManager webDriverManager, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      waitHelper = new WaitHelper(_webDriverManager);
      _scenarioContext = scenarioContext;
      ScenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      favoritesListsPage = new FavoritesListsPage(_webDriverManager);
      addItemsPage = new AddItemsPage(_webDriverManager);
    }

    public void CreateFavoritesList(string regionIndustry, string FavoritesListName, string industry = "notspecified")
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickCreateListButton();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      favoritesListsPage.EnterName(FavoritesListName);
      favoritesListsPage.ClickIndustySelect();

      switch (industry)
      {
        case "Electrical":
          favoritesListsPage.SelectIndustry("Electrical");
          break;
        case "Mechanical":
          favoritesListsPage.SelectIndustry("Mechanical");
          break;
        default:
          if (regionIndustry == "CHMech" || regionIndustry == "CAMech" || regionIndustry == "USMech" || regionIndustry == "UKMech")
          {
            favoritesListsPage.SelectIndustry("Mechanical");
          }
          else
          {
            favoritesListsPage.SelectIndustry("Electrical");
          }
          break;
      }

          if (regionIndustry == "CHMech" || regionIndustry == "CHElec")
      {
        favoritesListsPage.SelectContentLanguage("French (Switzerland)");
      }
          
    
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickCreateButton();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
    }

    public bool CheckFavoritesListCreated(string regionIndustry, string favoritesListName, string industry = "default")
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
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
      favoritesListsPage.WaitForTitleNameToBeVisible(favoritesListName);
      favoritesListsPage.ClickTitleName(favoritesListName);
      WaitForAllThreeSpinnersToBeInvisible();
      try
      {
        Assert.Equal(favoritesListsPage.NameDisplayedValue(), favoritesListName);
        Assert.Equal(favoritesListsPage.IndustryDisplayed(), industry);
        return true;
      }
      catch (System.Exception)
      {
        return false;
      }      
    }

    public void CancelCreateFavoritesList(string regionIndustry, string FavoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickCreateListButton();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      favoritesListsPage.EnterName(FavoritesListName);
      favoritesListsPage.ClickIndustySelect();
      if (regionIndustry == "CHMech" || regionIndustry == "CAMech" || regionIndustry == "USMech" || regionIndustry == "UKMech")
      {
        favoritesListsPage.SelectIndustry("Mechanical");
      }
      else
      {
        favoritesListsPage.SelectIndustry("Electrical");
      }

      if (regionIndustry == "CHMech" || regionIndustry == "CHElec")
      {
        favoritesListsPage.SelectContentLanguage("French (Switzerland)");
      }
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickCancelButton();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
    }

  

    public void CreateFavoritesListWithDuplicateName(string regionIndustry, string FavoritesListName, string industry = "notspecified")
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickCreateListButton();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      favoritesListsPage.EnterName(FavoritesListName);
      favoritesListsPage.ClickIndustySelect();

      switch (industry)
      {
        case "Electrical":
          favoritesListsPage.SelectIndustry("Electrical");
          break;
        case "Mechanical":
          favoritesListsPage.SelectIndustry("Mechanical");
          break;
        default:
          if (regionIndustry == "CHMech" || regionIndustry == "CAMech" || regionIndustry == "USMech" || regionIndustry == "UKMech")
          {
            favoritesListsPage.SelectIndustry("Mechanical");
          }
          else
          {
            favoritesListsPage.SelectIndustry("Electrical");
          }
          break;
      }

      if (regionIndustry == "CHMech" || regionIndustry == "CHElec")
      {
        favoritesListsPage.SelectContentLanguage("French (Switzerland)");
      }
    }


    public void DeleteAFavoritesList(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      var count = favoritesListsPage.CountNameDisplayed();
      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(favoritesListsPage.NameDisplayedValue(), favoritesListName);
          favoritesListsPage.ClickDeleteFavouriteListButton();
          favoritesListsPage.ClickModalSubmit();
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
    }

    public void CancelDeleteAFavoritesList(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();

      var count = favoritesListsPage.CountNameDisplayed();
      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(favoritesListsPage.NameDisplayedValue(), favoritesListName);
          favoritesListsPage.ClickDeleteFavouriteListButton();
          favoritesListsPage.ClickCancelButton();
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
    }


    public void EditsAFavoritesListName(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();

      var count = favoritesListsPage.CountNameDisplayed();
      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(favoritesListsPage.NameDisplayedValue(), favoritesListName);
          favoritesListsPage.ClickEditButton();
          //    favoritesListsPage.ClickModalSubmit();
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
      favoritesListsPage.EnterUpdatedName(favoritesListName);
    }


    public void FindAFavoritesList(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      var count = favoritesListsPage.CountNameDisplayed();
      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(favoritesListsPage.NameDisplayedValue(), favoritesListName);
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
    }

    public void CheckFavoritesListDeleted(string favoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      var count = favoritesListsPage.CountNameDisplayed();
      bool listDeleted = true;
      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          favoritesListsPage.ClickDeleteFavouriteListButton();
          favoritesListsPage.ClickModalSubmit();
          i--;
          count--;
          listDeleted = false;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
      Assert.True(listDeleted);
    }

    public bool CheckFavoritesListNotCreated(string regionIndustry, string favoritesListName)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
      var count = favoritesListsPage.CountNameDisplayed();  
      WaitForAllThreeSpinnersToBeInvisible();

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(favoritesListsPage.NameDisplayedAt(i), favoritesListName);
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
      favoritesListsPage.WaitForHeaderNameToBeVisible();
      var count = favoritesListsPage.CountNameDisplayed();
      WaitForAllThreeSpinnersToBeInvisible();

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          Assert.Equal(favoritesListsPage.NameDisplayedAt(i), favoritesListName);
          return true;
        }
        catch (System.Exception)
        {
          continue;
        }

      }
      return false;
    }


    public void DeleteAllFavoritesLists()
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      var count = favoritesListsPage.CountNameDisplayed();
      for (int i = 0; i < count; i++)
      {
        WaitForAllThreeSpinnersToBeInvisible();
        favoritesListsPage.WaitForNameToExist();
        favoritesListsPage.WaitForNameToBeVisible(i);
        favoritesListsPage.WaitForNameToBeClickable(i);
        favoritesListsPage.ClickNameDisplayed(i);
        WaitForAllThreeSpinnersToBeInvisible();
        try
        {
          WaitForAllThreeSpinnersToBeInvisible();
          favoritesListsPage.ClickDeleteFavouriteListButton();
          WaitForAllThreeSpinnersToBeInvisible();
          favoritesListsPage.WaitForCancelButtonToBeVisible();
          favoritesListsPage.ClickModalSubmit();
          WaitForAllThreeSpinnersToBeInvisible();
          favoritesListsPage.WaitForCancelButtonToBeInvisible();          
          favoritesListsPage.WaitForHeaderNameToBeVisible();
          favoritesListsPage.WaitForFavoritesListsToBeVisible();
          i--;
          count--;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
    }

    public void EditAFavoritesList(string favoritesListName, string favoritesListNameEdited)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForTitleNameToBeVisible(favoritesListName);
      favoritesListsPage.ClickTitleName(favoritesListName);
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickEditButton();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClearName();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.EnterName(favoritesListNameEdited);
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickSaveButton();
      WaitForAllThreeSpinnersToBeInvisible();
      NavigateToFavoritesHelper();
      favoritesListsPage.WaitForEditedTitleNameToBeVisible(favoritesListNameEdited);
    }

    public bool CheckFavoritesListEdited(string favoritesListNameEdited)
    {
      NavigateToFavoritesHelper();
      WaitForAllThreeSpinnersToBeInvisible();
      bool listEdited = false;
      favoritesListsPage.WaitForEditedTitleNameToBeVisible(favoritesListNameEdited);
      favoritesListsPage.ClickEditedTitleName(favoritesListNameEdited);
      WaitForAllThreeSpinnersToBeInvisible();
      try
      {
        Assert.Equal(favoritesListsPage.NameDisplayedValue(), favoritesListNameEdited);
        listEdited = true;
      }
      catch (System.Exception)
      {
        listEdited = false;
      }
      return listEdited;
    }

    public void CheckNoItemsMessage()
    {
      favoritesListsPage.WaitUntilNoItemsMessageIsVisible();
      Assert.Equal("There are no items here! Click \"Add Items\" to add your first item to this list.", favoritesListsPage.NoItemsMessageValue());
    }

    public void AddItemsToAFavoritesList(string regionIndustry)
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[GetRegionIndex(regionIndustry)];
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickAddItemsButton();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForClosePanelToBeVisible();
     // dj  favoritesListsPage.WaitForContentSourcesToBeVisible();
      addItemsPage.WaitForBeginYourSearchIconToBeVisible();
      addItemsPage.WaitForContentSourcesToBeVisible();
      addItemsPage.ClickContentSourcesDropdownArrow();
      WaitForAllThreeSpinnersToBeInvisible();
      addItemsPage.SelectContentSource(searchItem.ItemSource);
  // dj    WaitForAllThreeSpinnersToBeInvisible();
      addItemsPage.WaitForSpinnerIconToBeInvisible();
      addItemsPage.EnterItemSearchText(searchItem.SearchKey);
      addItemsPage.ClickSearchButton();
//  dj      addItemsPage.WaitForSpinnerIconToBeInvisible();
      WaitForAllThreeSpinnersToBeInvisible();
      if (regionIndustry == "USElec")
      {
        addItemsPage.WaitForUSCatalogNumberToBeVisible();
        WaitForAllThreeSpinnersToBeInvisible();
        addItemsPage.ClickUSListAt(searchItem.CatalogNumber);
        WaitForAllThreeSpinnersToBeInvisible();
      }
      else if (regionIndustry == "CAElec")
      {
        addItemsPage.WaitForCanCatalogNumberToBeVisible();
        WaitForAllThreeSpinnersToBeInvisible();
        addItemsPage.ClickCAListAt(searchItem.CatalogNumber);
        WaitForAllThreeSpinnersToBeInvisible();
      }
      else
      {
        addItemsPage.WaitForCatalogNumberToBeVisible();
        WaitForAllThreeSpinnersToBeInvisible();
        addItemsPage.ClickListAt(searchItem.CatalogNumber);
        WaitForAllThreeSpinnersToBeInvisible();
      }
      addItemsPage.WaitForAddToListButtonDisabledToBeInvisible();
      WaitForAllThreeSpinnersToBeInvisible();
      addItemsPage.ClickAddToListButton();
      addItemsPage.WaitForToastMessageToBeVisible();
      addItemsPage.WaitForToastMessageToNotBeVisible();
      addItemsPage.clickCloseIcon();
      WaitForAllThreeSpinnersToBeInvisible();
    }

  
    public void AddAssemblyItemsToAFavoritesList()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[8];

      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickAddItemsButton();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForClosePanelToBeVisible();
      favoritesListsPage.WaitForContentSourcesToBeVisible();
      addItemsPage.WaitForBeginYourSearchIconToBeVisible();
      addItemsPage.ClickAssembliesSearch();
      addItemsPage.WaitForContentSourcesToBeVisible();
      addItemsPage.ClickContentSourcesDropdownArrow();
      WaitForAllThreeSpinnersToBeInvisible();
      addItemsPage.SelectContentSource(searchItem.ItemSource);
      WaitForAllThreeSpinnersToBeInvisible();
      addItemsPage.WaitForSpinnerIconToBeInvisible();
      addItemsPage.EnterItemSearchText(searchItem.SearchKey);
      addItemsPage.ClickSearchButton();
      addItemsPage.WaitForSpinnerIconToBeInvisible();
      WaitForAllThreeSpinnersToBeInvisible();
      addItemsPage.WaitForAssemblyDescriptionToBeVisible();
      WaitForAllThreeSpinnersToBeInvisible();
      addItemsPage.ClickAssemblyListAt(searchItem.SearchKey);
      WaitForAllThreeSpinnersToBeInvisible();
      addItemsPage.WaitForAddToListButtonDisabledToBeInvisible();
      WaitForAllThreeSpinnersToBeInvisible();
      addItemsPage.ClickAddToListButton();
      addItemsPage.WaitForToastMessageToBeVisible();
      addItemsPage.WaitForToastMessageToNotBeVisible();
      addItemsPage.clickCloseIcon();
      WaitForAllThreeSpinnersToBeInvisible();
    }
    
    public void DeleteItemsFromAFavoritesList(string regionIndustry)
    {
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitCatalogNumberExists();
      favoritesListsPage.ClickFavoriteItemAt(0);
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickDeleteFavouriteItemButton();
      WaitForAllThreeSpinnersToBeInvisible();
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
      favoritesListsPage.WaitForTitleNameToBeVisible(favoritesListName);
      favoritesListsPage.DoubleClickTitleName(favoritesListName);
      WaitForAllThreeSpinnersToBeInvisible();
    }

    private void NavigateToFavoritesHelper()
    {
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForMyContentToBeVisible();
      favoritesListsPage.ClickMenuMyContent();
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.ClickItemLibraryLink();
      WaitForAllThreeSpinnersToBeInvisible();
      waitHelper.WaitUntilUrlContains("mycontent");
      favoritesListsPage.WaitForMyContentToBeVisible();
  // dj     favoritesListsPage.WaitForFavoritesListToExist();
  // dj     favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.WaitForFavoritesListsToBeDisplayed();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites");
      WaitForAllThreeSpinnersToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
    }

    public void WaitForAllThreeSpinnersToBeInvisible()
    {
      favoritesListsPage.WaitForBigOrangerSpinnerSpinnerToBeInvisible();
      favoritesListsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      favoritesListsPage.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
