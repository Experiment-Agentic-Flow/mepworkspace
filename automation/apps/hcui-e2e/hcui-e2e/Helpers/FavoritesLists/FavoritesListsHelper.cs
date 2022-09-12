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

    public void CreateFavoritesList(string regionIndustry, string FavoritesListName)
    {
      NavigateToFavoritesHelper();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.ClickCreateListButton();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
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
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.ClickCreateButton();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
    }

    public bool CheckFavoritesListCreated(string regionIndustry, string favoritesListName)
    {
      NavigateToFavoritesHelper();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
      string industry;
      if (regionIndustry == "CHMech" || regionIndustry == "CAMech" || regionIndustry == "USMech" || regionIndustry == "UKMech")
      {
        industry = "Mechanical";
      }
      else
      {
        industry = "Electrical";
      }

      favoritesListsPage.WaitForTitleNameToBeVisible();
      favoritesListsPage.ClickTitleName();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      try
      {
        favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListName);
        favoritesListsPage.IndustryDisplayed().ShouldBe(industry);
        return true;
      }
      catch (System.Exception)
      {
        return false;
      }      
    }

    public void DeleteAFavoritesList(string favoritesLstName)
    {
      NavigateToFavoritesHelper();
      var count = favoritesListsPage.CountNameDisplayed();
      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesLstName);
          favoritesListsPage.ClickDeleteButton();
          favoritesListsPage.ClickModalSubmit();
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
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
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListName);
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
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      var count = favoritesListsPage.CountNameDisplayed();
      bool listDeleted = true;
      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        try
        {
          favoritesListsPage.ClickDeleteButton();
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
      Equals(listDeleted, true);
    }

    public void DeleteAllFavoritesLists()
    {
      NavigateToFavoritesHelper();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      var count = favoritesListsPage.CountNameDisplayed();
      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
        favoritesListsPage.WaitForSpinnerIconToBeInvisible();
        favoritesListsPage.WaitForNameToExist();
        favoritesListsPage.WaitForNameToBeVisible(i);
        favoritesListsPage.WaitForNameToBeClickable(i);
        favoritesListsPage.ClickNameDisplayed(i);
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
        favoritesListsPage.WaitForSpinnerIconToBeInvisible();
        try
        {
          favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
          favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
          favoritesListsPage.WaitForSpinnerIconToBeInvisible();
          favoritesListsPage.ClickDeleteButton();
          favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
          favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
          favoritesListsPage.WaitForSpinnerIconToBeInvisible();
          favoritesListsPage.WaitForCancelButtonToBeVisible();
          favoritesListsPage.ClickModalSubmit();
          favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
          favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
          favoritesListsPage.WaitForSpinnerIconToBeInvisible();
          favoritesListsPage.WaitForCancelButtonToBeInvisible();          
          favoritesListsPage.WaitForHeaderNameToBeVisible();
          favoritesListsPage.WaitForTitleNameToBeInvisible();
          favoritesListsPage.WaitForEditedTitleNameToBeInvisible();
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
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.WaitForTitleNameToBeVisible();

      favoritesListsPage.ClickTitleName();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.ClickEditButton();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.ClearName();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.EnterName(favoritesListNameEdited);
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.ClickSaveButton();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      NavigateToFavoritesHelper();
      favoritesListsPage.WaitForEditedTitleNameToBeVisible();
    }

    public bool CheckFavoritesListEdited(string favoritesListNameEdited)
    {
      NavigateToFavoritesHelper();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();

      bool listEdited = false;
      favoritesListsPage.WaitForEditedTitleNameToBeVisible();
      favoritesListsPage.ClickEditedTitleName();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      try
      {
        favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListNameEdited);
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
      waitHelper.WaitUntilElementIsVisible(By.Id("noItemsMessage"), Times.MINUTE);
      favoritesListsPage.NoItemsMessageValue().ShouldBe("There are no items here! Click \"Add Item\" to add your first item to this list.");
    }

    public void AddItemsToAFavoritesList(string regionIndustry)
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[GetRegionIndex(regionIndustry)];
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.ClickAddItemsButton();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.WaitForClosePanelToBeVisible();
      favoritesListsPage.WaitForContentSourcesToBeVisible();
      addItemsPage.WaitForBeginYourSearchIconToBeVisible();
      addItemsPage.WaitForContentSourcesToBeVisible();
      addItemsPage.ClickContentSourcesDropdownArrow();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      addItemsPage.SelectContentSource(searchItem.ItemSource);
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      addItemsPage.WaitForSpinnerIconToBeInvisible();
      addItemsPage.EnterItemSearchText(searchItem.SearchKey);
      addItemsPage.ClickSearchButton();
      addItemsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      if (regionIndustry == "USElec")
      {
        addItemsPage.WaitForUSCatalogNumberToBeVisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
        favoritesListsPage.WaitForSpinnerIconToBeInvisible();
        addItemsPage.ClickUSListAt(searchItem.CatalogNumber);
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
        favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      }
      else if (regionIndustry == "CAElec")
      {
        addItemsPage.WaitForCanCatalogNumberToBeVisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
        favoritesListsPage.WaitForSpinnerIconToBeInvisible();
        addItemsPage.ClickCAListAt(searchItem.CatalogNumber);
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
        favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      }
      else
      {
        addItemsPage.WaitForCatalogNumberToBeVisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
        favoritesListsPage.WaitForSpinnerIconToBeInvisible();
        addItemsPage.ClickListAt(searchItem.CatalogNumber);
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
        favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
        favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      }
      addItemsPage.WaitForAddToListButtonDisabledToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      addItemsPage.ClickAddToListButton();
      addItemsPage.WaitForToastMessageToBeVisible();
      addItemsPage.WaitForToastMessageToNotBeVisible();
      addItemsPage.clickCloseIcon();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
    }

    public void DeleteItemsFromAFavoritesList(string regionIndustry)
    {
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.WaitCatalogNumberExists();
      favoritesListsPage.ClickFavoriteItemAt(0);
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.ClickDeleteButton();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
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
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.WaitForTitleNameToBeVisible();
      favoritesListsPage.DoubleClickTitleName();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
    }

    private void NavigateToFavoritesHelper()
    {
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.WaitForMyContentToBeVisible();
      favoritesListsPage.ClickMenuMyContent();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.ClickItemLibraryLink();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();      
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      waitHelper.WaitUntilUrlContains("mycontent");
      favoritesListsPage.WaitForMyContentToBeVisible();
      favoritesListsPage.WaitForFavoritesListToExist();
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.WaitForFavoritesListsToBeDisplayed();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites");
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible2();
      favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
    }
  }
}
