using hcui_e2e.Helpers.FavoritesLists;
using hcui_e2e.Helpers.Takeoff;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.Takeoff;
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
    private FavoritesListsHelper _favoritesListsHelper;
    private FavoritesListsPage _favoritesListsPage;

    private string _favoritesListName = "TestFirstListName";
    private string _scenarioRegionIndustry;
    private string _favoritesListNameEdited = "TestFirstListNameEdited";

    public FavoritesListsSteps(FavoritesListsHelper favoritesListsHelper, FavoritesListsPage favoritesListsPage, ScenarioContext scenarioContext)
    {
      _favoritesListsHelper = favoritesListsHelper;
      _favoritesListsPage = favoritesListsPage;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator creates a favorites list")]
    public void WhenTheEstimatorCreatesAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
    }

    [Then(@"the favorites list is created")]
    public void ThenTheFavoritesListIsCreated()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, _favoritesListName));
    }

    [When(@"the estimator deletes all favorites lists")]
    public void WhenTheEstimatorDeletesAllFavoritesLists()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
    }

    [Then(@"all the favorites lists are deleted")]
    public void ThenAllTheFavoritesListsAreDeleted()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListDeleted());
    }

    [When(@"the estimator edits a Favorites List")]
    public void WhenTheEstimatorEditsAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.EditAFavoritesList(_favoritesListName, _favoritesListNameEdited);
    }

    [Then(@"the favorites list is edited")]
    public void ThenTheFavoritesListIsEdited()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListEdited(_favoritesListNameEdited));
    }

    [When(@"the estimator adds items to a Favorites List")]
    public void WhenTheEstimatorAddsItemsToAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsHelper.SelectAFavoritesList(_favoritesListName);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsHelper.AddItemsToAFavoritesList(_scenarioRegionIndustry);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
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

    [When(@"the estimator deletes items from a Favorites List")]
    public void WhenTheEstimatorDeletesItemsFromAFavoritesList()
    {
      _favoritesListsHelper.SelectAFavoritesList(_favoritesListName);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsHelper.DeleteItemsFromAFavoritesList(_scenarioRegionIndustry);
    }

    [Then(@"the items are deleted from the Favorites List")]
    public void ThenTheItemsAreDeletedFromTheFavoritesList()
    {
      _favoritesListsPage.WaitUntilNoItemsMessageIsVisible();
      Assert.Equal("There are no items here! Click \"Add Items\" to add your first item to this list.", _favoritesListsPage.NoItemsMessageValue());
    }


    [When(@"the estimator adds the item to the favourites list")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesList()
    {
      CommonMethodToCreateFavoriteList();
      _favoritesListsHelper.AddItemToFavoritesFromItemLibrary();

    }


    #region private method
    private void CommonMethodToCreateFavoriteList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsHelper.SelectAFavoritesList(_favoritesListName);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();

      #endregion
    }
  }
}
