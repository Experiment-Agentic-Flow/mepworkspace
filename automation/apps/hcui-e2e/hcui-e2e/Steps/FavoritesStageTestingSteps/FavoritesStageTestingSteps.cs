using hcui_e2e.Helpers.FavoritesLists;
using hcui_e2e.Pages.FavoritesLists;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.FavoritesStageTestingSteps
{
  [Binding]
  public sealed class FavoritesStageTestingSteps
  {
    private FavoritesListsHelper _favoritesListsHelper;
    private FavoritesListsPage _favoritesListsPage;
    private string _scenarioRegionIndustry;

    public string favoritesListName = "TestFirstListName";
    public string favoritesListNameEdited = "TestFirstListNameEdited";

    public FavoritesStageTestingSteps(FavoritesListsHelper favoritesListsHelper, FavoritesListsPage favoritesListsPage, ScenarioContext scenarioContext)
    {
      _favoritesListsHelper = favoritesListsHelper;
      _favoritesListsPage = favoritesListsPage;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator cancels the creation of a favorites list")]
    public void WhenTheEstimatorCancelsTheCreationOfAFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CancelCreateFavoritesList(_scenarioRegionIndustry, favoritesListName);
    }

    [Then(@"the favorites list is not created")]
    public void ThenTheFavoritesListIsNotCreated()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListNotCreated(_scenarioRegionIndustry, favoritesListName));
    }

    [When(@"the estimator creates an Electrical favorites list")]
    public void WhenTheEstimatorCreatesAnElectricalFavoritesList()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, favoritesListName, "Electrical");
    }

    [Then(@"an Electrical favorites list is created")]
    public void ThenAnElectricalFavoritesListIsCreated()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, favoritesListName, "Electrical"));
    }

    [When(@"the estimator creates a favorites list with a duplicate name")]
    public void WhenTheEstimatorCreatesAFavoritesListWithADuplicateName()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.CreateFavoritesListWithDuplicateName(_scenarioRegionIndustry, favoritesListName);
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

    [When(@"the estimator edits a favorites list but does not save")]
    public void WhenTheEstimatorEditsAFavoritesListButDoesNotSave()
    {
      _favoritesListsHelper.DeleteAllFavoritesLists();
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.EditsAFavoritesListNameAndDoesNotSave(favoritesListName);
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
      _favoritesListsHelper.CreateFavoritesList(_scenarioRegionIndustry, favoritesListName);
      _favoritesListsHelper.CancelDeleteAFavoritesList(favoritesListName);
    }

    [Then(@"the favorites list is not deleted")]
    public void ThenTheFavoritesListIsNotDeleted()
    {
      Assert.True(_favoritesListsHelper.CheckFavoritesListNotDeleted(favoritesListName));
    }
  }
}
