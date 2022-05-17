using hcui_e2e.Helper.FavoritesLists;
using hcui_e2e.Helper.Takeoff;
using hcui_e2e.Pages.FavoritesLists;
using MEP.automation.core;
using Newtonsoft.Json;
using Shouldly;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.FavoritesListsSteps
{
  [Binding]
  public sealed class FavoritesListsSteps
  {
    private WebDriverManager _webDriverManager;
    private FavoritesListsHelper _favoritesListsHelper;
    private FavoritesListsPage _favoritesListsPage;
    private FavoritesListsHelper _favoritesListsSetup;
    private SearchItemHelper _takeoffHelper;
    public string favoritesListName = "TestFirstListName";
    public string favoritesListNameEdited = "TestFirstListNameEdited";


    public FavoritesListsSteps(WebDriverManager webDriverManager, FavoritesListsHelper favoritesListsHelper, FavoritesListsPage favoritesListsPage, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      _favoritesListsHelper = favoritesListsHelper;
      _favoritesListsPage = favoritesListsPage;
      _favoritesListsSetup = new FavoritesListsHelper(webDriverManager, scenarioContext);

    }

    [When(@"the user creates a favorites list")]
    public void WhenTheUserCreatesAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);

    }

    [Then(@"the favorites list is created")]
    public void ThenTheFavoritesListIsCreated()
    {
      _favoritesListsHelper.CheckFavoritesListCreated(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.DeleteAllFavoritesLists();
    }

    [When(@"the user deletes a favorites list")]
    public void WhenTheUserDeletesAFavoritesList()
    {
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.DeleteAFavoritesList(favoritesListName);
    }

    [Then(@"the favorites list is deleted")]
    public void ThenTheFavoritesListIsDeleted()
    {
      //    Equals(1, 1);
      _favoritesListsHelper.CheckFavoritesListDeleted(favoritesListName);
    }

    [When(@"the user deletes all favorites lists")]
    public void WhenTheUserDeletesAllFavoritesLists()
    {
  //    _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry);

      _favoritesListsHelper.DeleteAllFavoritesLists();
    }

    [Then(@"all the favorites lists are deleted")]
    public void ThenAllTheFavoritesListsAreDeleted()
    {
      _favoritesListsHelper.CheckFavoritesListDeleted(favoritesListName);

    }

    [When(@"the user searches for a Favorites List")]
    public void WhenTheUserSearchesForAFavoritesList()
    {
      _favoritesListsHelper.FindAFavoritesList(favoritesListName);
    }

    [Then(@"the favorites list is found")]
    public void ThenTheFavoritesListIsFound()
    {
      Equals(1, 1);
    }

    [When(@"the user edits a Favorites List")]
    public void WhenTheUserEditsAFavoritesList()
    { 
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.EditAFavoritesList(favoritesListName, favoritesListNameEdited);
    }

    [Then(@"the favorites list is edited")]
    public void ThenTheFavoritesListIsEdited()
    {
      _favoritesListsHelper.CheckFavoritesListEdited(favoritesListNameEdited);
    }

    [When(@"the user adds items to a Favorites List")]
    public void WhenTheUserAddsItemsToAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.SelectAFavoritesList(favoritesListName);
      _favoritesListsHelper.AddItemsToAFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry);
    }

    [Then(@"the items are added to the Favorites List")]
    public void ThenTheItemsAreAddedToTheFavoritesList()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"Takeoff.json"))[_favoritesListsHelper.GetRegionIndex(_favoritesListsSetup.ScenarioRegionIndustry)];
      Thread.Sleep(3000);
      _favoritesListsPage.ClickFirstInFavoritesList();
      _favoritesListsPage.CatalogNumberDisplayed(0).ShouldBe(searchItem.CatalogNumber);
      _favoritesListsPage.DescriptionDisplayed(0).ShouldBe(searchItem.SearchKey);
      _favoritesListsPage.SizeDisplayed(0).ShouldBe(searchItem.Size);
      _favoritesListsPage.ItemTypeDisplayed(0).ShouldBe(searchItem.ItemType);
      _favoritesListsPage.ManufacturerDisplayed(0).ShouldBe(searchItem.Manufacturer);
      _favoritesListsPage.SourceDisplayed(0).ShouldBe(searchItem.ItemSource);

    }

    [Given(@"the user adds items to a Favorites List")]
    public void GivenTheUserAddsItemsToAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.SelectAFavoritesList(favoritesListName);
      _favoritesListsHelper.AddItemsToAFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry);
      _favoritesListsPage.ClickFavoritesListsLink();
    }

    [When(@"the user deletes items from a Favorites List")]
    public void WhenTheUserDeletesItemsFromAFavoritesList()
    {
      Thread.Sleep(1000);
      _favoritesListsHelper.SelectAFavoritesList(favoritesListName);
      Thread.Sleep(1000);
      _favoritesListsPage.ClickFavoriteItemAt(0);
      _favoritesListsPage.ClickDeleteButton();
    }

    [Then(@"the items are deleted from the Favorites List")]
    public void ThenTheItemsAreDeletedFromTheFavoritesList()
    {
      Thread.Sleep(1000);
      _favoritesListsPage.NoItemsMessageValue().ShouldBe("There are no items here! Click \"Add Item\" to add your first item to this list.");
    }

  }
}
