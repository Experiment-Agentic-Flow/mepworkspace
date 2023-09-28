using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.FavoritesLists;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System;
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
    private CommonHelper _commonHelper;
    private EstimateLineItemData _countBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[6];
    private string _favoritesListName = "TestFirstListName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string _favoritesListNameEdited = "TestFirstListNameEdited" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private FavoritesListsHelper _favoritesListsHelper;
    private FavoritesListsPage _favoritesListsPage;
    private string _scenarioRegionIndustry;

    public FavoritesListsSteps(FavoritesListsHelper favoritesListsHelper, FavoritesListsPage favoritesListsPage, ScenarioContext scenarioContext, CommonHelper commonHelper)
    {
      _favoritesListsHelper = favoritesListsHelper;
      _favoritesListsPage = favoritesListsPage;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _commonHelper = commonHelper;
    }

    [Given(@"the estimator takeoff a Count based Trade Service item from Favorites in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedTradeServiceFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInGraphical();
    }

    [Given(@"the estimator takeoff a Length based Trade Service item from Favorites in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInGraphical();
    }

    [Then(@"all the favorites lists are deleted")]
    public void ThenAllTheFavoritesListsAreDeleted()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListDeleted());
    }

    [Then(@"an Electrical favorites list is created")]
    public void ThenAnElectricalFavoritesListIsCreated()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, _favoritesListName, "Electrical"));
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

    [Then(@"the favorites list is not created")]
    public void ThenTheFavoritesListIsNotCreated()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListNotCreated(_scenarioRegionIndustry, _favoritesListName));
    }

    [Then(@"the favorites list is not deleted")]
    public void ThenTheFavoritesListIsNotDeleted()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListNotDeleted(_favoritesListName));
    }

    [Then(@"the items are added to the Favorites List")]
    public void ThenTheItemsAreAddedToTheFavoritesList()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[_favoritesListsHelper.GetRegionIndex(_scenarioRegionIndustry)];
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
      _favoritesListsPage.ClickFirstInFavoritesList();
      Assert.Equal(searchItem.CatalogNumber, _favoritesListsPage.CatalogNumberDisplayed(0));
      Assert.Equal(searchItem.SearchString, _favoritesListsPage.DescriptionDisplayed(0));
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

    [Then(@"the save button is disabled")]
    public void ThenTheSaveButtonIsDisabled()
    {
      Assert.False(_favoritesListsPage.IsSaveButtonEnabled());
    }

    [When(@"enters a the Name is not unique")]
    public void WhenEntersATheNameIsNotUnique()
    {
      _favoritesListsHelper.EnterNotUniqueName(_favoritesListName);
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
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[2];
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromItemLibrary(searchItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from a count based Trade service item")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromACountBasedTradeServiceItem()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[0];
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromTradeService(searchItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from a length based Trade service item")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromALengthBasedTradeServiceItem()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[1];
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromTradeService(searchItem);
      _favoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from Assemblies")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromAssemblies()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[8];
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromAssemblies(searchItem);
    }

    [When(@"the estimator adds the item to the favourites list from Item Library")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromItemLibrary()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[9];
      _favoritesListsHelper.CommonMethodToCreateFavoriteList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.AddItemToFavoritesFromItemLibrary(searchItem);
    }

    [When(@"the estimator cancels delete of a favorites list")]
    public void WhenTheEstimatorCancelsDeleteOfAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.CancelDeleteAFavoritesList(_favoritesListName);
    }

    [When(@"the estimator cancels the creation of a favorites list")]
    public void WhenTheEstimatorCancelsTheCreationOfAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CancelCreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
    }

    [When(@"the estimator creates a favorites list")]
    public void WhenTheEstimatorCreatesAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
    }

    [When(@"the estimator creates a favorites list with a duplicate name")]
    public void WhenTheEstimatorCreatesAFavoritesListWithADuplicateName()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.CreateFavoritesListWithDuplicateName(_scenarioRegionIndustry, _favoritesListName);
    }

    [When(@"the estimator creates an Electrical favorites list")]
    public void WhenTheEstimatorCreatesAnElectricalFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName, "Electrical");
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

    [When(@"the estimator edits a favorites list but does not save")]
    public void WhenTheEstimatorEditsAFavoritesListButDoesNotSave()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
      _favoritesListsHelper.EditsAFavoritesListNameAndDoesNotSave(_favoritesListName);
    }
  }
}
