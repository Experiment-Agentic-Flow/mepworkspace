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
    //dj
    private ScenarioContext _scenarioContext;
    FavoritesListsPage favoritesListsPage;
    //dj
    public string ScenarioRegionIndustry;

    public FavoritesListsHelper(WebDriverManager webDriverManager, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      waitHelper = new WaitHelper(_webDriverManager);
      //dj
      _scenarioContext = scenarioContext;
      //dj
      ScenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      favoritesListsPage = new FavoritesListsPage(_webDriverManager);
    }
    public void CreateFavoritesList(string regionIndustry, string FavoritesListName)
    {

     
     // Thread.Sleep(1000);
     
      favoritesListsPage.WaitForMyContentToBeVisibile();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", 60);

      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.ClickFavoritesListsLink();
   
      waitHelper.WaitUntilUrlContains("favorites", 60);
      waitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-header=\"name\"]"), Times.MINUTE);
      favoritesListsPage.ClickCreateListButton();
      // This ensures the the test for duplicate names works
      favoritesListsPage.EnterName("Abc123");
      Thread.Sleep(2000);
      favoritesListsPage.EnterName(FavoritesListName);
      Thread.Sleep(2000);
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
        favoritesListsPage.SelectContentLanguage("estimates.languageFrenchSwitzerland");
      }
      favoritesListsPage.ClickCreateButton();
    }

    public void CheckFavoritesListCreated(string regionIndustry, string favoritesListName)
    {


      //   Thread.Sleep(1000);

      favoritesListsPage.WaitForMyContentToBeVisibile();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", 60);
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites", 60);
      waitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-header=\"name\"]"), Times.MINUTE);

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

      Thread.Sleep(1000);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);

        Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListName);
          favoritesListsPage.IndustryDisplayed().ShouldBe(industry);
          return;
        }
        catch (System.Exception)
        {

          continue;
        }
      }
      Thread.Sleep(100);

    }
    public void DeleteAFavoritesList(string favoritesLstName)
    {

      favoritesListsPage.WaitForMyContentToBeVisibile();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", 60);
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites", 60);
      waitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-header=\"name\"]"), Times.MINUTE);

   //   Thread.Sleep(3000);

      var count = favoritesListsPage.CountNameDisplayed();

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(1000);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);

        Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesLstName);
          favoritesListsPage.ClickDeleteButton();
          Thread.Sleep(1000);
          favoritesListsPage.ClickModalSubmit();
          Thread.Sleep(1000);
          break;
        }
        catch (System.Exception)
        {

          continue;
        }
      }
      Thread.Sleep(100);

    }


    public void FindAFavoritesList(string favoritesListName)
    {
      favoritesListsPage.WaitForMyContentToBeVisibile();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", 60);
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites", 60);
      waitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-header=\"name\"]"), Times.MINUTE);

      var count = favoritesListsPage.CountNameDisplayed();
      bool listFound = false;

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(1000);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);

        Thread.Sleep(1000);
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
      Thread.Sleep(100);
      if (listFound == true)
      {

      }
    }

    public void CheckFavoritesListDeleted(string favoritesListName)
    {
      favoritesListsPage.WaitForMyContentToBeVisibile();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", 60);
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites", 60);
      waitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-header=\"name\"]"), Times.MINUTE);

      var count = favoritesListsPage.CountNameDisplayed();
      bool listDeleted = true;

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(1000);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);

        Thread.Sleep(1000);
        try
        {
          favoritesListsPage.ClickDeleteButton();
          Thread.Sleep(1000);
          favoritesListsPage.ClickModalSubmit();
          Thread.Sleep(1000);
          i--;
          count--;
          listDeleted = false;
        }
        catch (System.Exception)
        {

          continue;
        }
      }
      Thread.Sleep(100);

      _ = Equals(listDeleted, true);
    }



    public void DeleteAllFavoritesLists()
    {
     // Thread.Sleep(2000);
      favoritesListsPage.WaitForMyContentToBeVisibile();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", 60);
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites", 60);
      waitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-header=\"name\"]"), Times.MINUTE);
     // Thread.Sleep(1000);
      var count = favoritesListsPage.CountNameDisplayed();

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(1000);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);

        Thread.Sleep(1000);
        try
        {
          favoritesListsPage.ClickDeleteButton();
          Thread.Sleep(1000);
          favoritesListsPage.ClickModalSubmit();
          Thread.Sleep(1000);
          i--;
          count--;
        }
        catch (System.Exception)
        {

          continue;
        }
      }
      Thread.Sleep(100);

    }


    public void EditAFavoritesList(string favoritesListName, string favoritesListNameEdited)
    {
      favoritesListsPage.WaitForMyContentToBeVisibile();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", 60);
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites", 60);
      waitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-header=\"name\"]"), Times.MINUTE);

      var count = favoritesListsPage.CountNameDisplayed();
      bool listFound = false;

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(1000);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);

        Thread.Sleep(1000);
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
      Thread.Sleep(100);
      if (listFound == true)
      {
  //      FavoritesLists editedFavoriteslists = JsonConvert.DeserializeObject<List<FavoritesLists>>(File.ReadAllText(@".\FavoritesLists.json"))[1];
        favoritesListsPage.ClickEditButton();
        favoritesListsPage.EnterName(favoritesListNameEdited);
        favoritesListsPage.ClickSaveButton();
      }
    }

    public void CheckFavoritesListEdited(string favoritesListNameEdited)
    {
      favoritesListsPage.WaitForMyContentToBeVisibile();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", 60);
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites", 60);
      waitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-header=\"name\"]"), Times.MINUTE);

      var count = favoritesListsPage.CountNameDisplayed();

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(1000);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);

        Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListNameEdited);
          break;
        }
        catch (System.Exception)
        {

          continue;
        }
      }
      Thread.Sleep(100);
    }

    public void CheckNoItemsMessage()
    {
      waitHelper.WaitUntilElementIsVisible(By.Id("noItemsMessage"), Times.MINUTE);
      favoritesListsPage.NoItemsMessageValue().ShouldBe("There are no items here! Click \"Add Item\" to add your first item to this list.");
    }


    public void AddItemsToAFavoritesList(string regionIndustry)
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"Takeoff.json"))[GetRegionIndex(regionIndustry)];

      SearchPage takeoffPage = new SearchPage(_webDriverManager);
      favoritesListsPage.ClickAddItemsButton();
      Thread.Sleep(1000);
      takeoffPage.ClickSearchButton();

      // Sleeps & clicking on Item Labrary etc added because search was flakey

      Thread.Sleep(1000);
      takeoffPage.ClickContentSourcesDropdownArrow();
      Thread.Sleep(1000);
      takeoffPage.SelectContentSource("Item Library");
      takeoffPage.EnterItemSearchText(searchItem.SearchKey);
      takeoffPage.ClickSearchButton();
      takeoffPage.WaitForSpinnerIconToBeInvisible();
      Thread.Sleep(1000);
      takeoffPage.ClickContentSourcesDropdownArrow();
      Thread.Sleep(1000);
      takeoffPage.SelectContentSource(searchItem.ItemSource);
      Thread.Sleep(1000);
      takeoffPage.EnterItemSearchText(searchItem.SearchKey);
      Thread.Sleep(1000);
      takeoffPage.ClickSearchTextBox();
      Thread.Sleep(1000);
      takeoffPage.ClickSearchButton();
      takeoffPage.WaitForSpinnerIconToBeInvisible();
      takeoffPage.ClickSearchButton();
      takeoffPage.WaitForSpinnerIconToBeInvisible();
      Thread.Sleep(3000);

      if (regionIndustry == "USElec")
      {
        takeoffPage.ClickUSListAt(0);
      }
      else if (regionIndustry == "CAElec")
      {
        takeoffPage.ClickCAListAt(0);
      }
      else
      {
        takeoffPage.ClickListAt(0);
      }
          
      
      takeoffPage.ClickAddToListButton();
      takeoffPage.clickCloseIcon();
    }

    public void DeleteItemsFromAFavoritesList(string regionIndustry)
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"Takeoff.json"))[GetRegionIndex(regionIndustry)];
     
      SearchPage takeoffPage = new SearchPage(_webDriverManager);
      Thread.Sleep(1000);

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
      favoritesListsPage.WaitForMyContentToBeVisibile();
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", 60);
      favoritesListsPage.WaitForFavoritesListsToBeVisible();
      favoritesListsPage.ClickFavoritesListsLink();
      waitHelper.WaitUntilUrlContains("favorites", 60);
      waitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-header=\"name\"]"), Times.MINUTE);

      var count = favoritesListsPage.CountNameDisplayed();
      bool listFound = false;

      Actions actions = new Actions(_webDriverManager.WebDriver);

      Thread.Sleep(1000);

      for (int i = 0; i < count; i++)
      {
        favoritesListsPage.ClickNameDisplayed(i);

        Thread.Sleep(1000);
        try
        {
          favoritesListsPage.NameDisplayedValue().ShouldBe(favoritesListName);
          listFound = true;
          favoritesListsPage.ClickListAt(i);
          
          break;
        }
        catch (System.Exception)
        {

          continue;
        }
      }
      Thread.Sleep(100);
      if (listFound == true)
      {

      }
    }
    private void NavigateToFavoritesHelper()
    {
      favoritesListsPage.ClickMenuProjects();
      waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      favoritesListsPage.ClickMenuMyContent();
      waitHelper.WaitUntilUrlContains("mycontent", Times.MINUTE);
    }
  }

}
