using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.NewFavoritesLists;
using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NewFavoritesLists
{
  [Binding]
  public class NewFavoritesListsSteps
  {
    private static List<NewFavoritesDataModel> favoritesData = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"));
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private NewFavoritesListsHelper _newFavoritesListsHelper;
    private NewFavoritesListsPage _newFavoritesPage;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<EstimateLineItemData> customAssemblyData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/CustomAssembly.json"));
    private List<EstimateLineItemData> estimateLineItems = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"));
    private List<NewFavoritesDataModel> favoritesListsData = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"));
    private string firstFavoriteListName = favoritesData[0].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private List<EstimateLineItemData> graphicalContentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"));
    private List<EstimateLineItemData> itemLibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ItemLibrary.json"));
    private List<EstimateLineItemData> itemLibraryList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private string secondFavoriteListName = favoritesData[2].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string editedFavoriteListName = favoritesData[4].FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public NewFavoritesListsSteps(
       CommonHelper commonHelper, NewFavoritesListsPage newFavoritesPage,
      NewFavoritesListsHelper newFavoritesListsHelper,
      ScenarioContext scenarioContext, Spinners spinner, AssertHelper assertHelper
      )
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _newFavoritesListsHelper = newFavoritesListsHelper;
      _newFavoritesPage = newFavoritesPage;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinner;
    }

    [Given(@"the estimator add a count based Item Library item to favorite")]
    public void GivenTheEstimatorAddACountBasedItemLibraryItemToFavorite()
    {
      _commonHelper.CommonStepsToAddACountBasedItemLibraryItemToFavorite();
    }

    [Given(@"the estimator add a count based Trade service item to favorite")]
    public void GivenTheEstimatorAddACountBasedTradeServiceItemToFavorite()
    {
      _commonHelper.NavigateToAppropriateFavoritesPage(estimateLineItems[6]);
    }

    [Given(@"the estimator add a length based Item Library item to favorite")]
    public void GivenTheEstimatorAddALengthBasedItemLibraryItemToFavorite()
    {
      _commonHelper.CommonStepsToAddALengthBasedItemLibraryItemToFavorite();
    }

    [Given(@"the estimator add a length based Trade service item to favorite")]
    public void GivenTheEstimatorAddALengthtBasedTradeServiceItemToFavorite()
    {
      _commonHelper.NavigateToAppropriateFavoritesPage(estimateLineItems[10]);
    }

    [Then(@"all the new favorites lists are deleted")]
    public void ThenAllTheNewFavoritesListsAreDeleted()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListDeleted(favoritesListsData[1]));
    }

    [Then(@"the favorite item is removed")]
    public void ThenTheFavoriteItemIsRemoved()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoriteItemListIsDeleted(favoritesListsData[3]));
    }

    [Then(@"the favorite list is moved")]
    public void ThenTheFavoriteListIsMoved()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, secondFavoriteListName, 0));
      _newFavoritesPage.ClickOnChevron();
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, firstFavoriteListName, 1));
    }

    [Then(@"the new favorites list is created")]
    public void ThenTheNewFavoritesListIsCreated()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, firstFavoriteListName, 0));
    }

    [Then(@"the new favorites list is updated")]
    public void ThenTheNewFavoritesListIsUpdated()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, editedFavoriteListName, 0));
    }

    [When(@"the estimator choose to move the favorite lists")]
    public void WhenTheEstimatorChooseToMoveTheFavoriteLists()
    {
      WhenTheEstimatorCreatesANewFavoritesList();
      _newFavoritesListsHelper.CreateFavoritesList(secondFavoriteListName, toastMessageDataList[3]);
      _newFavoritesPage.DragAndDropFavoriteList();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    [When(@"the estimator choose to remove a favorite Item Library item")]
    public void WhenTheEstimatorChooseToRemoveAFavoriteItemLibraryItem()
    {
      _commonHelper.NavigateToAppropriateFavoritesPage(itemLibraryList[3]);
      _newFavoritesListsHelper.CommonStepsToDeleteAnItem(toastMessageDataList[6]);
    }

    [When(@"the estimator choose to remove a favorite Trade service item")]
    public void WhenTheEstimatorChooseToRemoveAFavoriteTradeServiceItem()
    {
      _commonHelper.NavigateToAppropriateFavoritesPage(estimateLineItems[6]);
      _newFavoritesListsHelper.CommonStepsToDeleteAnItem(toastMessageDataList[6]);
    }

    [When(@"the estimator creates a new favorites list")]
    public void WhenTheEstimatorCreatesANewFavoritesList()
    {
      _newFavoritesListsHelper.DeleteAllFavoritesLists(_scenarioRegionIndustry, toastMessageDataList[4]);
      _newFavoritesListsHelper.CreateFavoritesList(firstFavoriteListName, toastMessageDataList[3]);
    }

    [When(@"the estimator deletes all new favorites lists")]
    public void WhenTheEstimatorDeletesAllNewFavoritesLists()
    {
      _newFavoritesListsHelper.DeleteAllFavoritesLists(_scenarioRegionIndustry, toastMessageDataList[4]);
    }

    [When(@"the estimator edits a new Favorites List")]
    public void WhenTheEstimatorEditsANewFavoritesList()
    {
      WhenTheEstimatorCreatesANewFavoritesList();
      _newFavoritesListsHelper.EditAFavoritesList(editedFavoriteListName, toastMessageDataList[7]);
    }

    // Takeoff

    [Then(@"the Count based Item Library item  is displayed in the audit trail")]
    public void ThenTheCountBasedItemLibraryItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, itemLibraryData[0], 0);
    }

    [Then(@"the custom length and count assembly is displayed in the audit trail")]
    public void ThenTheCustomLengthAndCountAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, customAssemblyData[1], 0);
    }

    [Then(@"the Audit trail is displayed with the custom length and count assembly")]
    public void ThenTheCustomLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, customAssemblyData[0], 0);
    }

    [Then(@"the Length based Item Library item  is displayed in the audit trail")]
    public void ThenTheLengthBasedItemLibraryItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, itemLibraryData[1], 0);
    }

    [Then(@"the new favorite count based Trade Service item is displayed in the audit trail")]
    public void ThenTheNewFavoriteCountBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, graphicalContentData[8], 0);
    }

    [Then(@"the new favorite length based Trade Service item is displayed in the audit trail")]
    public void ThenTheNewFavoriteLengthBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, contentData[9], 0);
    }

    [Then(@"the new favorite length based Trade Service item is displayed in the audit trail after graphical takeoff")]
    public void ThenTheNewFavoriteLengthBasedTradeServiceItemIsDisplayedInTheAuditTrailAfterGraphicalTakeoff()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, graphicalContentData[9], 0);
    }

    // Fullscreen

    [When(@"the estimator takeoff a Count based Item Library item from Favorites in Full screen Takeoff")]
    public void WhenTheEstimatorTakeoffACountBasedItemLibraryItemFromFavoritesInFullScreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInFullscreen();
    }

    [When(@"the estimator takeoff a Length based Item Library item from Favorites in Full screen Takeoff")]
    public void WhenTheEstimatorTakeoffALengthBasedItemLibraryItemFromFavoritesInFullScreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInFullscreen();
    }

    // Graphical

    [When(@"the estimator takeoff a Count based Item Library item from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffACountBasedItemLibraryItemFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInGraphical();
    }

    [When(@"the estimator takeoff after adding a count based Favorites item to a Length only assembly")]
    public void WhenTheEstimatorChooseToGraphicalTakeOffALengthOnlyAssemblyAndACountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemAfterAddingFavoriteItemInGraphical();
    }

    [When(@"the estimator takeoff a Length based Item Library item from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphical();
    }
  }
}
