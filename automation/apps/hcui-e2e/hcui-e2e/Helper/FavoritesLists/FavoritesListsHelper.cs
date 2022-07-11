using hcui_e2e.Pages.FavoritesLists;
using MEP.automation.project.Pages;
using MEP.automation.core;
using MEP.automation.core.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using Shouldly;
using System.Threading;
using TechTalk.SpecFlow;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Linq;
using System.Collections;
using hcui_e2e.Pages.Takeoff;
using hcui_e2e.Helper.Takeoff;
using MEP.automation.core.Values;

namespace hcui_e2e.Helper.FavoritesLists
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

      favoritesListsPage.ClickCreateListButton();
      favoritesListsPage.WaitForFavoritesNameInputToBeVisible();
      favoritesListsPage.EnterName(FavoritesListName);
      favoritesListsPage.ClickIndustySelect();
      if (regionIndustry == "CHMech" || regionIndustry == "CAMech" || regionIndustry == "USMech" || regionIndustry == "UKMech ")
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
      favoritesListsPage.ClickCreateButton();
    }

    public bool  CheckFavoritesListCreated(string regionIndustry, string favoritesListName)
    {
      NavigateToFavoritesHelper();

      var count = favoritesListsPage.CountNameDisplayed();
      string industry;

      Actions actions = new Actions(_webDriverManager.WebDriver);

     
      if (regionIndustry == "CHMech" || regionIndustry == "CAMech" || regionIndustry == "USMech" || regionIndustry == "UKMech ")
      {
        industry ="Mechanical";
      }
      else
      {
        industry = "Electrical";
      }
   //   waitHelper.WaitUntilUrlContains("favorites");
   //   favoritesListsPage.WaitForCreateButtonToBeVisible();

      Thread.Sleep(500);

      for (int i = 0; i < count; i++)
      {
        //  favoritesListsPage.WaitForName(i);
        favoritesListsPage.WaitForNameToBeClickable(i);
        favoritesListsPage.ClickNameDisplayed(i);

   //     Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListName);
          favoritesListsPage.IndustryDisplayed().ShouldBe(industry);
          return true;
        }
        catch (System.Exception)
        {

          continue;
        }
      }
   //   Thread.Sleep(100);
      return false;

    }
    public void DeleteAFavoritesList(string favoritesLstName)
    {
      NavigateToFavoritesHelper();

      var count = favoritesListsPage.CountNameDisplayed();

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(500);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.WaitForNameToBeClickable(i);
        favoritesListsPage.ClickNameDisplayed(i);

   //     Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesLstName);
          favoritesListsPage.ClickDeleteButton();
     //     Thread.Sleep(1000);
          favoritesListsPage.ClickModalSubmit();
      //    Thread.Sleep(1000);
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
   //   Thread.Sleep(100);
    }


    public void FindAFavoritesList(string favoritesListName)
    {
      NavigateToFavoritesHelper();

      var count = favoritesListsPage.CountNameDisplayed();
      bool listFound = false;

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(500);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.WaitForNameToBeClickable(i);
        favoritesListsPage.ClickNameDisplayed(i);

   //     Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListName);
          listFound = true;
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
  //    Thread.Sleep(100);
      if (listFound == true)
      {
      }
    }

    public void CheckFavoritesListDeleted(string favoritesListName)
    {
      NavigateToFavoritesHelper();

      var count = favoritesListsPage.CountNameDisplayed();
      bool listDeleted = true;

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(500);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.WaitForNameToBeClickable(i);
        favoritesListsPage.ClickNameDisplayed(i);

  //      Thread.Sleep(1000);
        try
        {
          favoritesListsPage.ClickDeleteButton();
       //   Thread.Sleep(1000);
          favoritesListsPage.ClickModalSubmit();
       //   Thread.Sleep(1000);
          i--;
          count--;
          listDeleted = false;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
//      Thread.Sleep(100);

      _ = Equals(listDeleted, true);
    }



    public void DeleteAllFavoritesLists()
    {
      NavigateToFavoritesHelper();

      var count = favoritesListsPage.CountNameDisplayed();

      Actions actions = new Actions(_webDriverManager.WebDriver);
      //   favoritesListsPage.WaitForCreateButtonToBeVisible();
  //    waitHelper.WaitUntilUrlContains("favorites");
    //  favoritesListsPage.WaitForCreateButtonToBeVisible();
      Thread.Sleep(500);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.WaitForNameToBeClickable(i);
        favoritesListsPage.ClickNameDisplayed(i);

       // Thread.Sleep(500);
        try
        {
          favoritesListsPage.ClickDeleteButton();
     //     Thread.Sleep(500);
          favoritesListsPage.ClickModalSubmit();
          favoritesListsPage.WaitForModalSubmitToBeInvisible();
      //    Thread.Sleep(500);
          i--;
          count--;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
    //  Thread.Sleep(100);
    }


    public void EditAFavoritesList(string favoritesListName, string favoritesListNameEdited)
    {
      NavigateToFavoritesHelper();

      var count = favoritesListsPage.CountNameDisplayed();
      bool listFound = false;

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(500);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.WaitForNameToBeClickable(i);
        favoritesListsPage.ClickNameDisplayed(i);

  //      Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListName);
          listFound = true;
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
 //     Thread.Sleep(100);
      if (listFound == true)
      {
        favoritesListsPage.ClickEditButton();
        favoritesListsPage.ClearName();
        favoritesListsPage.EnterName(favoritesListNameEdited);
        favoritesListsPage.ClickSaveButton();
      }
    }

    public bool CheckFavoritesListEdited(string favoritesListNameEdited)
    {
      NavigateToFavoritesHelper();

      var count = favoritesListsPage.CountNameDisplayed();
      bool listEdited = false;

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(500);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);
        listEdited = true;

   //     Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListNameEdited);
          listEdited = true;
        //  return true;
          break;
        }
        catch (System.Exception)
        {
          listEdited=false;
          continue;
        }
      }
  //    Thread.Sleep(100);
    //  return true;
      return _ = Equals(listEdited, true);
    // _ = Equals(listEdited, true);
    }

    public void CheckNoItemsMessage()
    {
      waitHelper.WaitUntilElementIsVisible(By.Id("noItemsMessage"), Times.MINUTE);
      favoritesListsPage.NoItemsMessageValue().ShouldBe("There are no items here! Click \"Add Item\" to add your first item to this list.");
    }


    public void AddItemsToAFavoritesList(string regionIndustry)
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[GetRegionIndex(regionIndustry)];

      favoritesListsPage.ClickAddItemsButton();
      favoritesListsPage.WaitForClosePanelToBeVisible();
      favoritesListsPage.WaitForContentSourcesToBeVisible();
      addItemsPage.WaitForBeginYourSearchIconToBeVisible();
      addItemsPage.WaitForContentSourcesToBeVisible();
      addItemsPage.ClickContentSourcesDropdownArrow();
      addItemsPage.SelectContentSource("Item Library");
      addItemsPage.EnterItemSearchText(searchItem.SearchKey);
      addItemsPage.ClickSearchButton();
      addItemsPage.WaitForSpinnerIconToBeInvisible();
      addItemsPage.ClickContentSourcesDropdownArrow();
      addItemsPage.SelectContentSource(searchItem.ItemSource);
      addItemsPage.EnterItemSearchText(searchItem.SearchKey);
      addItemsPage.ClickSearchTextBox();
      addItemsPage.ClickSearchButton();
      addItemsPage.WaitForSpinnerIconToBeInvisible();
      addItemsPage.ClickSearchButton();
      addItemsPage.WaitForSpinnerIconToBeInvisible();

      if (regionIndustry == "USElec")
      {
        addItemsPage.ClickUSListAt(0);
      }
      else if (regionIndustry == "CAElec")
      {
        addItemsPage.ClickCAListAt(0);
      }
      else
      {
        addItemsPage.ClickListAt(0);
      }
          
      
      addItemsPage.ClickAddToListButton();
      addItemsPage.clickCloseIcon();
    }

    public void DeleteItemsFromAFavoritesList(string regionIndustry)
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[GetRegionIndex(regionIndustry)];
     
   //   Thread.Sleep(1000);
      favoritesListsPage.WaitNameVisible(0);
      favoritesListsPage.ClickFavoriteItemAt(0);
      Thread.Sleep(1000);
      favoritesListsPage.ClickDeleteButton();
    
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

      var count = favoritesListsPage.CountNameDisplayed();
      bool listFound = false;

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(500);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.WaitForNameToBeVisible(i);
        favoritesListsPage.WaitForNameToBeClickable(i);
        favoritesListsPage.ClickNameDisplayed(i);

//        Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListName);
          listFound = true;
          favoritesListsPage.DoubleClickListAt(i);
          
          break;
        }
        catch (System.Exception)
        {
          continue;
        }
      }
 //     Thread.Sleep(100);
      if (listFound == true)
      {
      }
    }


    private void NavigateToFavoritesHelper()
    {
      favoritesListsPage.WaitForMyContentToBeVisible();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent");
      favoritesListsPage.WaitForMyContentToBeVisible();
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.WaitForFavoritesListsToBeDisplayed();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites");
      favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      favoritesListsPage.WaitForHeaderNameToBeVisible();
    }

  }

}
