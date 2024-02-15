using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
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
    private FavoritesListsPage _favoritesListsPage;
    private string _favoritesListName = "TestFirstListName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string _favoritesListNameEdited = "TestFirstListNameEdited" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string _scenarioRegionIndustry;
    private FavoritesHelper _takeoffFavoritesListsHelper;

    public FavoritesListsSteps(
      FavoritesListsPage favoritesListsPage, ScenarioContext scenarioContext, CommonHelper commonHelper,
      FavoritesHelper favoritesHelper
      )
    {
      _commonHelper = commonHelper;
      _favoritesListsPage = favoritesListsPage;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _takeoffFavoritesListsHelper = favoritesHelper;
    }

    [Given(@"the estimator takeoff a Count based Trade Service item from Favorites in Graphical Takeoff")]
    [When(@"the estimator takeoff a Count based Trade Service item from Favorites in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedTradeServiceFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInGraphical();
    }

    [Given(@"the estimator takeoff a Length based Trade Service item from Favorites in Graphical Takeoff")]
    [When(@"the estimator takeoff a Length based Trade Service item from Favorites in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInGraphical();
    }

    [Then(@"all the favorites lists are deleted")]
    public void ThenAllTheFavoritesListsAreDeleted()
    {
      Assert.True(_takeoffFavoritesListsHelper.CheckFavoritesListDeleted());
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
      Assert.True(_takeoffFavoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, _favoritesListName));
    }

    [Then(@"the favorites list is edited")]
    public void ThenTheFavoritesListIsEdited()
    {
      Assert.True(_takeoffFavoritesListsHelper.CheckFavoritesListEdited(_favoritesListNameEdited));
    }

    [Then(@"the favorites list is not created")]
    public void ThenTheFavoritesListIsNotCreated()
    {
      Assert.True(_takeoffFavoritesListsHelper.CheckFavoritesListNotCreated(_favoritesListName));
    }

    [Then(@"the favorites list is not deleted")]
    public void ThenTheFavoritesListIsNotDeleted()
    {
      Assert.True(_takeoffFavoritesListsHelper.CheckFavoritesListNotDeleted(_favoritesListName));
    }

    [Then(@"the items are added to the Favorites List")]
    public void ThenTheItemsAreAddedToTheFavoritesList()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[_takeoffFavoritesListsHelper.GetRegionIndex(_scenarioRegionIndustry)];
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
      _takeoffFavoritesListsHelper.EnterNotUniqueName(_favoritesListName);
    }

    [When(@"the estimator adds items to a Favorites List")]
    public void WhenTheEstimatorAddsItemsToAFavoritesList()
    {
      _takeoffFavoritesListsHelper.CommonMethodToCreateFavoriteList(_favoritesListName);
      _takeoffFavoritesListsHelper.AddItemsToAFavoritesList(_scenarioRegionIndustry, _countBasedTradeServiceFavoriteItem);
    }

    [When(@"the estimator adds the item to the favourites list from an item")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromACountBasedItem()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[2];
      _takeoffFavoritesListsHelper.CommonMethodToCreateFavoriteList(_favoritesListName);
      _takeoffFavoritesListsHelper.AddItemToFavoritesFromItemLibrary(searchItem);
      _takeoffFavoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from a count based Trade service item")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromACountBasedTradeServiceItem()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[0];
      _takeoffFavoritesListsHelper.DeleteAllFavoritesLists();
      _takeoffFavoritesListsHelper.CommonMethodToCreateFavoriteList(_favoritesListName);
      _takeoffFavoritesListsHelper.AddItemToFavoritesFromTradeService(searchItem);
      _takeoffFavoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from a length based Trade service item")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromALengthBasedTradeServiceItem()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/FavSearchItem.json"))[1];
      _takeoffFavoritesListsHelper.CommonMethodToCreateFavoriteList(_favoritesListName);
      _takeoffFavoritesListsHelper.AddItemToFavoritesFromTradeService(searchItem);
      _takeoffFavoritesListsHelper.WaitForAllThreeSpinnersToBeInvisible();
    }

    [When(@"the estimator adds the item to the favourites list from Assemblies")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromAssemblies()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[8];
      _takeoffFavoritesListsHelper.CommonMethodToCreateFavoriteList(_favoritesListName);
      _takeoffFavoritesListsHelper.AddItemToFavoritesFromAssemblies(searchItem);
    }

    [When(@"the estimator adds the item to the favourites list from Item Library")]
    public void WhenTheEstimatorAddsTheItemToTheFavouritesListFromItemLibrary()
    {
      EstimateLineItemData searchItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[9];
      _takeoffFavoritesListsHelper.CommonMethodToCreateFavoriteList(_favoritesListName);
      _takeoffFavoritesListsHelper.AddItemToFavoritesFromItemLibrary(searchItem);
    }

    [When(@"the estimator cancels delete of a favorites list")]
    public void WhenTheEstimatorCancelsDeleteOfAFavoritesList()
    {
      _takeoffFavoritesListsHelper.DeleteAllFavoritesLists();
      _takeoffFavoritesListsHelper.CreateFavoritesList(_favoritesListName);
      _takeoffFavoritesListsHelper.CancelDeleteAFavoritesList(_favoritesListName);
    }

    [When(@"the estimator cancels the creation of a favorites list")]
    public void WhenTheEstimatorCancelsTheCreationOfAFavoritesList()
    {
      _takeoffFavoritesListsHelper.DeleteAllFavoritesLists();
      _takeoffFavoritesListsHelper.CancelCreateFavoritesList(_scenarioRegionIndustry, _favoritesListName);
    }

    [When(@"the estimator creates a favorites list")]
    public void WhenTheEstimatorCreatesAFavoritesList()
    {
      _takeoffFavoritesListsHelper.DeleteAllFavoritesLists();
      _takeoffFavoritesListsHelper.CreateFavoritesList(_favoritesListName);
    }

    [When(@"the estimator creates a favorites list with a duplicate name")]
    public void WhenTheEstimatorCreatesAFavoritesListWithADuplicateName()
    {
      _takeoffFavoritesListsHelper.DeleteAllFavoritesLists();
      _takeoffFavoritesListsHelper.CreateFavoritesList(_favoritesListName);
      _takeoffFavoritesListsHelper.CreateFavoritesListWithDuplicateName(_favoritesListName);
    }

    [When(@"the estimator deletes all favorites lists")]
    public void WhenTheEstimatorDeletesAllFavoritesLists()
    {
      _takeoffFavoritesListsHelper.DeleteAllFavoritesLists();
    }

    [When(@"the estimator deletes items from a Favorites List")]
    public void WhenTheEstimatorDeletesItemsFromAFavoritesList()
    {
      _takeoffFavoritesListsHelper.SelectAFavoritesList(_favoritesListName);
      _takeoffFavoritesListsHelper.DeleteItemsFromAFavoritesList();
    }

    [When(@"the estimator edits a Favorites List")]
    public void WhenTheEstimatorEditsAFavoritesList()
    {
      _takeoffFavoritesListsHelper.DeleteAllFavoritesLists();
      _takeoffFavoritesListsHelper.CreateFavoritesList(_favoritesListName);
      _takeoffFavoritesListsHelper.EditAFavoritesList(_favoritesListName, _favoritesListNameEdited);
    }

    [When(@"the estimator edits a favorites list but does not save")]
    public void WhenTheEstimatorEditsAFavoritesListButDoesNotSave()
    {
      _takeoffFavoritesListsHelper.DeleteAllFavoritesLists();
      _takeoffFavoritesListsHelper.CreateFavoritesList(_favoritesListName);
      _takeoffFavoritesListsHelper.EditsAFavoritesListNameAndDoesNotSave(_favoritesListName);
    }
  }
}
