using hcui_e2e.Helpers.FavoritesLists;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Helpers.Takeoff;
using hcui_e2e.Pages.FavoritesLists;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.FavoritesListsSteps
{
  [Binding]
  public class FavoritesListsSteps
  {
    private SearchItem _countBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[6];
    private string _favoritesListName = "TestFirstListName";
    private string _favoritesListNameEdited = "TestFirstListNameEdited";
    private FavoritesListsHelper _favoritesListsHelper;
    private FavoritesListsPage _favoritesListsPage;
    private ItemHelper _itemHelper;
    private ItemLibrary _itemLibrary = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];
    private ItemLibraryHelper _itemLibraryHelper;
    private string _scenarioRegionIndustry;
    private ItemLibrary naElecItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];

    public FavoritesListsSteps(FavoritesListsHelper favoritesListsHelper, FavoritesListsPage favoritesListsPage, ItemHelper itemHelper, ItemLibrary itemLibrary, ItemLibraryHelper itemLibraryHelper, ScenarioContext scenarioContext)
    {
      _favoritesListsHelper = favoritesListsHelper;
      _favoritesListsPage = favoritesListsPage;
      _itemHelper = itemHelper;
      _itemLibrary = itemLibrary;
      _itemLibraryHelper = itemLibraryHelper;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Then(@"all the favorites lists are deleted")]
    public void ThenAllTheFavoritesListsAreDeleted()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListDeleted());
    }

    [Then(@"the favorites list is created")]
    public void ThenTheFavoritesListIsCreated()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, _favoritesListName));
    }

    [Then(@"the favorites list is edited")]
    public void ThenTheFavoritesListIsEdited()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListEdited(_favoritesListNameEdited));
    }

    [Then(@"the items are added to the Favorites List")]
    public void ThenTheItemsAreAddedToTheFavoritesList()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[_favoritesListsHelper.GetRegionIndex(_scenarioRegionIndustry)];
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickFirstInFavoritesList();
      Assert.Equal(searchItem.CatalogNumber, _favoritesListsPage.CatalogNumberDisplayed(0));
      Assert.Equal(searchItem.SearchKey, _favoritesListsPage.DescriptionDisplayed(0));
      Assert.Equal(searchItem.Size, _favoritesListsPage.SizeDisplayed(0));
      Assert.Equal(searchItem.ItemType, _favoritesListsPage.ItemTypeDisplayed(0));
      Assert.Equal(searchItem.Manufacturer, _favoritesListsPage.ManufacturerDisplayed(0));
      Assert.Equal(searchItem.ItemSource, _favoritesListsPage.SourceDisplayed(0));
    }

    [Then(@"the items are deleted from the Favorites List")]
    public void ThenTheItemsAreDeletedFromTheFavoritesList()
    {
      _favoritesListsPage.WaitUntilNoItemsMessageIsVisible();
      Assert.Equal("There are no items here! Click \"Add Items\" to add your first item to this list.", _favoritesListsPage.NoItemsMessageValue());
    }

    [When(@"the estimator adds the item to the favourites list from Trade service")]
    [When(@"the estimator adds items to a Favorites List")]
    public void WhenTheEstimatorAddsItemsToAFavoritesList()
    {
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemsToAFavoritesList(_scenarioRegionIndustry, _countBasedTradeServiceFavoriteItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from a count based item")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromACountBasedItem()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[2];
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromItemLibrary(searchItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from a count based Trade service item")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromACountBasedTradeServiceItem()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[0];
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromTradeService(searchItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from a length based Trade service item")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromALengthBasedTradeServiceItem()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[1];
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromTradeService(searchItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from Assemblies")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromAssemblies()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[8];
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromAssemblies(searchItem);
    }

    [When(@"the estimator adds the item to the favourites list from Item Library")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromItemLibrary()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[9];
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromItemLibrary(searchItem);
    }

    [When(@"the estimator creates a favorites list")]
    public void WhenTheEstimatorCreatesAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
    }
    [When(@"the estimator deletes all favorites lists")]
    public void WhenTheEstimatorDeletesAllFavoritesLists()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
    }
    [When(@"the estimator deletes items from a Favorites List")]
    public void WhenTheEstimatorDeletesItemsFromAFavoritesList()
    {
      _favoritesListsHelper.SelectAFavoritesList(_favoritesListName);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsHelper.DeleteItemsFromAFavoritesList(_scenarioRegionIndustry);
    }

    [When(@"the estimator edits a Favorites List")]
    public void WhenTheEstimatorEditsAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.EditAFavoritesList(_favoritesListName, _favoritesListNameEdited);
    }
  }
}
