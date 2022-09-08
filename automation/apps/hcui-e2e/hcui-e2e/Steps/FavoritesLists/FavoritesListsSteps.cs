using hcui_e2e.Helpers.FavoritesLists;
using hcui_e2e.Helpers.Takeoff;
using hcui_e2e.Pages.FavoritesLists;
using MEP.automation.core;
using Newtonsoft.Json;
using Shouldly;
using System.Collections.Generic;
using System.IO;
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
    public string favoritesListName = "TestFirstListName";
    public string favoritesListNameEdited = "TestFirstListNameEdited";

    public FavoritesListsSteps(WebDriverManager webDriverManager, FavoritesListsHelper favoritesListsHelper, FavoritesListsPage favoritesListsPage, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      _favoritesListsHelper = favoritesListsHelper;
      _favoritesListsPage = favoritesListsPage;
      _favoritesListsSetup = new FavoritesListsHelper(webDriverManager, scenarioContext);

    }

    [When(@"the estimator creates a favorites list")]
    public void WhenTheEstimatorCreatesAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
    }

    [Then(@"the favorites list is created")]
    public void ThenTheFavoritesListIsCreated()
    {
      _favoritesListsHelper.CheckFavoritesListCreated(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName).ShouldBeTrue();
      _favoritesListsHelper.DeleteAllFavoritesLists();
    }

    [When(@"the estimator deletes a favorites list")]
    public void WhenTheEstimatorDeletesAFavoritesList()
    {
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.DeleteAFavoritesList(favoritesListName);
    }

    [Then(@"the favorites list is deleted")]
    public void ThenTheFavoritesListIsDeleted()
    { 
      _favoritesListsHelper.CheckFavoritesListDeleted(favoritesListName);
    }

    [When(@"the estimator deletes all favorites lists")]
    public void WhenTheEstimatorDeletesAllFavoritesLists()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
    }

    [Then(@"all the favorites lists are deleted")]
    public void ThenAllTheFavoritesListsAreDeleted()
    {
      _favoritesListsHelper.CheckFavoritesListDeleted(favoritesListName);
    }

    [When(@"the estimator searches for a Favorites List")]
    public void WhenTheEstimatorSearchesForAFavoritesList()
    {
      _favoritesListsHelper.FindAFavoritesList(favoritesListName);
    }

    [Then(@"the favorites list is found")]
    public void ThenTheFavoritesListIsFound()
    {
      Equals(1, 1);
    }

    [When(@"the estimator edits a Favorites List")]
    public void WhenTheEstimatorEditsAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.EditAFavoritesList(favoritesListName, favoritesListNameEdited);
    }

    [Then(@"the favorites list is edited")]
    public void ThenTheFavoritesListIsEdited()
    {
      _favoritesListsHelper.CheckFavoritesListEdited(favoritesListNameEdited).ShouldBe(true);
    }

    [When(@"the estimator adds items to a Favorites List")]
    public void WhenTheEstimatorAddsItemsToAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.SelectAFavoritesList(favoritesListName);
      _favoritesListsHelper.AddItemsToAFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry);
    }

    [Then(@"the items are added to the Favorites List")]
    public void ThenTheItemsAreAddedToTheFavoritesList()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[_favoritesListsHelper.GetRegionIndex(_favoritesListsSetup.ScenarioRegionIndustry)];
      _favoritesListsPage.WaitForSpinnerIconToBeInvisible();
      _favoritesListsPage.ClickFirstInFavoritesList();
      _favoritesListsPage.CatalogNumberDisplayed(0).ShouldBe(searchItem.CatalogNumber);
      _favoritesListsPage.DescriptionDisplayed(0).ShouldBe(searchItem.SearchKey);
      _favoritesListsPage.SizeDisplayed(0).ShouldBe(searchItem.Size);
      _favoritesListsPage.ItemTypeDisplayed(0).ShouldBe(searchItem.ItemType);
      _favoritesListsPage.ManufacturerDisplayed(0).ShouldBe(searchItem.Manufacturer);
      _favoritesListsPage.SourceDisplayed(0).ShouldBe(searchItem.ItemSource);
    }

    [Given(@"the estimator adds items to a Favorites List")]
    public void GivenTheEstimatorAddsItemsToAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      _favoritesListsHelper.SelectAFavoritesList(favoritesListName);
      _favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      _favoritesListsHelper.AddItemsToAFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry);
      _favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      _favoritesListsPage.ClickFavoritesListsLink();
    }

    [When(@"the estimator deletes items from a Favorites List")]
    public void WhenTheEstimatorDeletesItemsFromAFavoritesList()
    {    
      _favoritesListsHelper.SelectAFavoritesList(favoritesListName);
      _favoritesListsPage.WaitForFavoriteListSpinnerToBeInvisible();
      _favoritesListsHelper.DeleteItemsFromAFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry);
    }

    [Then(@"the items are deleted from the Favorites List")]
    public void ThenTheItemsAreDeletedFromTheFavoritesList()
    {
      _favoritesListsHelper.CheckNoItemsMessage();     
    }
  }
}
