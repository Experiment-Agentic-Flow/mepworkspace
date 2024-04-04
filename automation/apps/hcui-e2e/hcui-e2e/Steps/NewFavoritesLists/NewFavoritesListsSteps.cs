using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.NewFavoritesLists;
using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NewFavoritesLists
{
  [Binding]
  public class NewFavoritesListsSteps
  {
    private CommonHelper _commonHelper;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<EstimateLineItemData> estimateLineItems = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"));
    private List<EstimateLineItemData> itemLibraryList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private List<NewFavoritesDataModel> favoritesListsData = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private NewFavoritesListsHelper _newFavoritesListsHelper;
    private NewFavoritesListsPage _newFavoritesPage;
    private Spinners _spinner;
    private static List<NewFavoritesDataModel> favoritesData = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"));
    private string editedFavoriteListName = favoritesData[4].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string firstFavoriteListName = favoritesData[0].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string secondFavoriteListName = favoritesData[2].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    public NewFavoritesListsSteps(
      CommonHelper commonHelper, NewFavoritesListsPage newFavoritesPage,
      NewFavoritesListsHelper newFavoritesListsHelper,
      Spinners spinner
      )
    {
      _commonHelper = commonHelper;
      _newFavoritesListsHelper = newFavoritesListsHelper;
      _newFavoritesPage = newFavoritesPage;
      _spinner = spinner;
    }

    [Given(@"selects the menu from (.*)")]
    public void GivenSelectsTheMenuFromMyContent(string menu)
    {
      _commonHelper.SelectMenuFromMyContent(menu);
    }

    [Given(@"the estimator add a count based Item Library item to favorite")]
    public void GivenTheEstimatorAddACountBasedItemLibraryItemToFavorite()
    {
      _commonHelper.CommonStepsToAddACountBasedItemLibraryItemToFavorite();
    }

    [Given(@"the estimator add a count based Trade service item to favorite")]
    public void GivenTheEstimatorAddACountBasedTradeServiceItemToFavorite()
    {
      _commonHelper.NavigateToAppropriateFavoritesPageAndAddItem(contentData[30]);
    }

    [Given(@"the estimator add a length based Item Library item to favorite")]
    public void GivenTheEstimatorAddALengthBasedItemLibraryItemToFavorite()
    {
      _commonHelper.CommonStepsToAddALengthBasedItemLibraryItemToFavorite();
    }

    [Given(@"the estimator add a length based Trade service item to favorite")]
    public void GivenTheEstimatorAddALengthtBasedTradeServiceItemToFavorite()
    {
      _commonHelper.NavigateToAppropriateFavoritesPageAndAddItem(estimateLineItems[10]);
    }

    [Then(@"all the lists are deleted")]
    public void ThenAllTheListsAreDeleted()
    {
      _newFavoritesListsHelper.CheckFavoritesListDeleted();
    }

    [Then(@"the favorite item is removed")]
    public void ThenTheFavoriteItemIsRemoved()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoriteItemListIsDeleted(favoritesListsData[3]));
    }

    [Then(@"the list is moved")]
    public void ThenTheListIsMoved()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(secondFavoriteListName));
      _newFavoritesPage.ClickOnChevron();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(firstFavoriteListName, true));
    }

    [Then(@"the list is updated")]
    public void ThenTheListIsUpdated()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(editedFavoriteListName));
    }

    [Then(@"the new list is created")]
    public void ThenTheNewListIsCreated()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(firstFavoriteListName));
    }

    [When(@"the estimator choose to move the lists")]
    public void WhenTheEstimatorChooseToMoveTheLists()
    {
      WhenTheEstimatorCreatesANewList();
      _newFavoritesListsHelper.CreateList(secondFavoriteListName, toastMessageDataList[3]);
      _newFavoritesListsHelper.MoveAList(toastMessageDataList[9]);
    }

    [When(@"the estimator choose to remove a favorite Item Library item")]
    public void WhenTheEstimatorChooseToRemoveAFavoriteItemLibraryItem()
    {
      _commonHelper.NavigateToAppropriateFavoritesPageAndAddAnItem(itemLibraryList[3]);
      _newFavoritesListsHelper.CommonStepsToDeleteAnItem(toastMessageDataList[6]);
    }

    [When(@"the estimator choose to remove a favorite Trade service item")]
    public void WhenTheEstimatorChooseToRemoveAFavoriteTradeServiceItem()
    {
      _commonHelper.NavigateToAppropriateFavoritesPageAndAddItem(estimateLineItems[10]);
      _newFavoritesListsHelper.CommonStepsToDeleteAnItem(toastMessageDataList[6]);
    }

    [Given(@"the estimator creates a new list")]
    [When(@"the estimator creates a new list")]
    public void WhenTheEstimatorCreatesANewList()
    {
      _newFavoritesListsHelper.DeleteAllLists(toastMessageDataList[4]);
      _newFavoritesListsHelper.CreateList(firstFavoriteListName, toastMessageDataList[3]);
    }

    [When(@"the estimator deletes all the lists")]
    public void WhenTheEstimatorDeletesAllTheLists()
    {
      _newFavoritesListsHelper.DeleteAllLists(toastMessageDataList[4]);
    }

    [When(@"the estimator edits a List")]
    public void WhenTheEstimatorEditsAList()
    {
      WhenTheEstimatorCreatesANewList();
      _newFavoritesListsHelper.EditAFavoritesList(editedFavoriteListName, toastMessageDataList[8]);
    }
  }
}
