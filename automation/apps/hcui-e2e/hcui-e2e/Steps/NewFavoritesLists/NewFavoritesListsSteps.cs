using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.NewFavoritesLists;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using OpenQA.Selenium;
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
    private static NewFavoritesDataModel favoritesName = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"))[0];
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private NewFavoritesListsHelper _newFavoritesListsHelper;
    private string _scenarioRegionIndustry;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private string favoriteListName = favoritesName.FavoriteListName + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private string favoriteAnotherListName = "AnotherFavList" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    private List<NewFavoritesDataModel> favoritesListsData = JsonConvert.DeserializeObject<List<NewFavoritesDataModel>>(File.ReadAllText(@"TestData/NewFavoritesLists/FavoritesLists.json"));
    private List<EstimateLineItemData> graphicalContentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"));
    private List<EstimateLineItemData> itemLibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ItemLibrary.json"));
    private List<EstimateLineItemData> itemList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private NewFavoritesListsPage _newFavoritesPage;

    public NewFavoritesListsSteps(
      NewFavoritesListsHelper newFavoritesListsHelper,
      ScenarioContext scenarioContext, AssertHelper assertHelper,
       CommonHelper commonHelper, NewFavoritesListsPage newFavoritesPage
      )
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _newFavoritesListsHelper = newFavoritesListsHelper;
      _newFavoritesPage = newFavoritesPage;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Then(@"all the new favorites lists are deleted")]
    public void ThenAllTheNewFavoritesListsAreDeleted()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListDeleted(favoritesListsData[1]));
    }

    [Then(@"the Count based Item Library item  is displayed in the audit trail")]
    public void ThenTheCountBasedItemLibraryItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, itemLibraryData[0], 0);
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

    [Then(@"the new favorites list is created")]
    public void ThenTheNewFavoritesListIsCreated()
    {
      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, favoriteListName));
    }

    [When(@"the estimator creates a new favorites list")]
    public void WhenTheEstimatorCreatesANewFavoritesList()
    {
      _newFavoritesListsHelper.DeleteAllFavoritesLists(_scenarioRegionIndustry, toastMessageDataList[4]);
      _newFavoritesListsHelper.CreateFavoritesList(favoriteListName, toastMessageDataList[3]);
    }

    [When(@"the estimator choose to move the favorite lists")]
    public void WhenTheEstimatorChooseToMoveTheFavoriteLists()
    {
      WhenTheEstimatorCreatesANewFavoritesList();
      _newFavoritesListsHelper.CreateFavoritesList(favoriteAnotherListName, toastMessageDataList[3]);
      _newFavoritesPage.DragAndDropFavoriteList();
    }

    [Then(@"the first favorite list is added to the second favorite list")]
    public void ThenTheFirstFavoriteListIsAddedToTheSecondFavoriteList()
    {
      // to check only 2 nd fav exists

      Assert.True(_newFavoritesListsHelper.CheckFavoritesListCreated(_scenarioRegionIndustry, favoriteAnotherListName));

      // to check the 1st fav is inside the 2 nd fav list

      //click on the chevron
      //   then again the check above for the first fav list
    }

    [When(@"the estimator deletes all new favorites lists")]
    public void WhenTheEstimatorDeletesAllNewFavoritesLists()
    {
      _newFavoritesListsHelper.DeleteAllFavoritesLists(_scenarioRegionIndustry, toastMessageDataList[4]);
    }

    [When(@"the estimator takeoff a Count based Item Library item from Favorites in Full screen Takeoff")]
    public void WhenTheEstimatorTakeoffACountBasedItemLibraryItemFromFavoritesInFullScreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInFullscreen();
    }

    [When(@"the estimator takeoff a Count based Item Library item from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffACountBasedItemLibraryItemFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemFromFavoritesInGraphical();
    }

    [When(@"the estimator takeoff a Length based Item Library item from Favorites in Full screen Takeoff")]
    public void WhenTheEstimatorTakeoffALengthBasedItemLibraryItemFromFavoritesInFullScreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInFullscreen();
    }

    [When(@"the estimator takeoff a Length based Item Library item from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemFromFavoritesInGraphical();
    }
  }
}
