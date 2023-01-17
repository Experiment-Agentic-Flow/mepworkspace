using hcui_e2e.Helpers.FavoritesLists;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.Helpers.Takeoff;
using hcui_e2e.Pages.FavoritesLists;
using MEP.automation.core;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.FavoritesStageTestingSteps
{
  [Binding]
  public sealed class FavoritesStageTestingSteps
  {
    private WebDriverManager _webDriverManager;
    private FavoritesListsHelper _favoritesListsHelper;
    private FavoritesListsPage _favoritesListsPage;
    private FavoritesListsHelper _favoritesListsSetup;
    public string favoritesListName = "TestFirstListName";
    public string favoritesListNameEdited = "TestFirstListNameEdited";
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemLibraryPage _itemLibraryPage;
    private ItemLibrary _itemLibrary = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];


    public FavoritesStageTestingSteps(WebDriverManager webDriverManager, FavoritesListsHelper favoritesListsHelper, FavoritesListsPage favoritesListsPage, ScenarioContext scenarioContext, ItemLibraryHelper itemLibraryHelper, ItemLibraryPage itemLibraryPage)
    {
      _webDriverManager = webDriverManager;
      _favoritesListsHelper = favoritesListsHelper;
      _favoritesListsPage = favoritesListsPage;
      _favoritesListsSetup = new FavoritesListsHelper(webDriverManager, scenarioContext);
      _itemLibraryHelper = itemLibraryHelper;
      _itemLibraryPage = itemLibraryPage;
    }

    [When(@"the estimator cancels the creation of a favorites list")]
    public void WhenTheEstimatorCancelsTheCreationOfAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CancelCreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
    }

    [Then(@"the favorites list is not created")]
    public void ThenTheFavoritesListIsNotCreated()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListNotCreated(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName));
    }

    [When(@"the estimator creates an Electrical favorites list")]
    public void WhenTheEstimatorCreatesAnElectricalFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName, "Electrical");
    }

    [Then(@"an Electrical favorites list is created")]
    public void ThenAnElectricalFavoritesListIsCreated()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListCreated(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName, "Electrical"));
    }

    [When(@"the estimator creates a Mechanical favorites list")]
    public void WhenTheEstimatorCreatesAMechanicalFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName, "Mechanical");
    }

    [Then(@"a Mechanical favorites list is created")]
    public void ThenAMechanicalFavoritesListIsCreated()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListCreated(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName, "Mechanical"));
    }

    [When(@"the estimator creates a favorites list with a duplicate name")]
    public void WhenTheEstimatorCreatesAFavoritesListWithADuplicateName()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.CreateFavoritesListWithDuplicateName(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
    }
    [Then(@"a red warning message is displayed just below the Name")]
    public void ThenARedWarningMessageIsDisplayedJustBelowTheName()
    {
      Assert.True(_favoritesListsPage.IsUniqueWarningMessageDisplayed());
    }
    [Then(@"the create button is disabled")]
    public void ThenTheCreateButtonIsDisabled()
    {
      Assert.False(_favoritesListsPage.IsCreateButtonEnabled());
    }


    [When(@"the estimator edits a favorites list")]
    public void WhenTheEstimatorEditsAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.EditsAFavoritesListName(favoritesListName);
    }


    [When(@"enters a the Name is not unique")]
    public void WhenEntersATheNameIsNotUnique()
    {
      _favoritesListsHelper.EnterNotUniqueName( favoritesListName);
    }

    [Then(@"the save button is disabled")]
    public void ThenTheSaveButtonIsDisabled()
    {
      Assert.False(_favoritesListsPage.IsSaveButtonEnabled());
    }

    [When(@"the estimator cancels delete of a favorites list")]
    public void WhenTheEstimatorCancelsDeleteOfAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.CancelDeleteAFavoritesList(favoritesListName);
    }

    [Then(@"the favorites list is not deleted")]
    public void ThenTheFavoritesListIsNotDeleted()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListNotDeleted(favoritesListName));
    }
    
    [When(@"the estimator adds Assembly items to a Favorites List")]
    public void WhenTheEstimatorAddsAssemblyItemsToAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_favoritesListsSetup.ScenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.SelectAFavoritesList(favoritesListName);
      _favoritesListsHelper.AddAssemblyItemsToAFavoritesList();
    }

    [Then(@"the Assembly items are added to the Favorites List")]
    public void ThenTheAssemblyItemsAreAddedToTheFavoritesList()
    {
      SearchItem searchItem = JsonConvert.DeserializeObject<List<SearchItem>>(File.ReadAllText(@"TestData/Takeoff.json"))[8];
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickFirstInFavoritesList();
      Assert.Equal(searchItem.CatalogNumber, _favoritesListsPage.CatalogNumberDisplayed(0));
      Assert.Equal(searchItem.SearchKey, _favoritesListsPage.DescriptionDisplayed(0));
      Assert.Equal(searchItem.Size, _favoritesListsPage.SizeDisplayed(0));
      Assert.Equal(searchItem.ItemType, _favoritesListsPage.ItemTypeDisplayed(0));
      Assert.Equal(searchItem.Manufacturer, _favoritesListsPage.ManufacturerDisplayed(0));
      Assert.Equal(searchItem.ItemSource, _favoritesListsPage.SourceDisplayed(0));
    }


    [When(@"the estimator adds Item Library items to a Favorites List")]
    public void WhenTheEstimatorAddsItemLibraryItemsToAFavoritesList()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
    }

  }
}
