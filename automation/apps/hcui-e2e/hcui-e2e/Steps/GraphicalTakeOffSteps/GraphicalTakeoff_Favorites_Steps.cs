using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.GraphicalTakeOffSteps
{
  [Binding]
  public class GraphicalTakeoff_Favorites_Steps
  {
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private string _scenarioRegionIndustry;
    private List<EstimateLineItemData> graphicalContentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"));
    private List<EstimateLineItemData> itemLibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ItemLibrary.json"));
    private List<EstimateLineItemData> customAssemblyData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/CustomAssembly.json"));
    private EstimateLineItemData _lengthBasedTradeServiceFavoriteItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"))[10];
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private ContentSearchPage _contentSearchPage;

    public GraphicalTakeoff_Favorites_Steps(
       AssertHelper assertHelper, CommonHelper commonHelper, ContentSearchPage contentSearchPage,
       ProjectHelper projectHelper,
       ScenarioContext scenarioContext, Spinners spinners
      )
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
    }

    [When(@"the estimator takeoff a Count based Trade Service item from New Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffACountBasedTradeServiceItemFromNewFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInGraphical();
    }

    [When(@"the estimator takeoff a Length based Trade Service item from New Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffALengthBasedTradeServiceItemFromNewFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthOrCountBasedTradeServiceItemInGraphical(_lengthBasedTradeServiceFavoriteItem);
    }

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

    [When(@"the estimator takeoff a length and count Assembly from Favorites in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffALengthAndCountAssemblyFromFavoritesInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountBasedAssemblyFromFavoritesInGraphical();
    }

    [When(@"the estimator takeoff a Trimble Recommended list in Graphical Takeoff")]
    public void WhenTheEstimatorTakeoffATrimbleRecommendedListInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffATrimbleRecommendedListInGraphical();
    }

    [Then(@"the new favorite count based Trade Service item is displayed in the audit trail")]
    public void ThenTheNewFavoriteCountBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, graphicalContentData[8], 0, necessaryOnlyGraphical:true);
    }

    [Then(@"the new favorite length based Trade Service item is displayed in the audit trail after graphical takeoff")]
    public void ThenTheNewFavoriteLengthBasedTradeServiceItemIsDisplayedInTheAuditTrailAfterGraphicalTakeoff()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, graphicalContentData[9], 0, necessaryOnlyGraphical: true);
    }

    [Then(@"the Count based Item Library item  is displayed in the audit trail")]
    public void ThenTheCountBasedItemLibraryItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, itemLibraryData[0], 0, necessaryOnlyGraphical: true);
    }

    [Then(@"the Length based Item Library item  is displayed in the audit trail")]
    public void ThenTheLengthBasedItemLibraryItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, itemLibraryData[1], 0, necessaryOnlyGraphical: true);
    }

    [Then(@"the Audit trail is displayed with the custom length and count assembly")]
    public void ThenTheCustomLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, customAssemblyData[0], 0, necessaryOnlyGraphical: true);
    }

    [Then(@"the custom length and count assembly is displayed in the audit trail")]
    public void ThenTheCustomLengthAndCountAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, customAssemblyData[1], 0, necessaryOnlyGraphical: true);
    }

    [Then(@"the length and count Assembly is displayed in the audit trail")]
    public void ThenTheLengthAndCountAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, graphicalContentData[6], 0, necessaryOnlyGraphical: true);
    }

    [Then(@"the Audit Trail is displayed with the Trimble Recommended list item")]
    public void ThenTheAuditTrailIsDisplayedWithTheTrimbleRecommendedListItem()
    {
      WaitForSpinnersToBeInvisible();

      var drilldownText = _contentSearchPage.ReturnTextFrom5Drilldown();
      _contentSearchPage.ClickAuditTrailLink();

      WaitForSpinnersToBeInvisible();

      int dataIndex = drilldownText == "Pipe" ? 10 : drilldownText == "Valves" ? 11 : -1;

      if (dataIndex != -1)
      {
        _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, graphicalContentData[dataIndex], 0, false, "", true);
      }

      _projectHelper.DeleteAllProjects();
    }

    private void WaitForSpinnersToBeInvisible()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
