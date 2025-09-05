using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class ItemLibrary_Takeoff_Steps
  {
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private string quantity = "10";

    public ItemLibrary_Takeoff_Steps(
      AssertHelper assertHelper,
      CommonHelper commonHelper, Spinners spinners,
      ProjectHelper projectHelper,
     ItemLibraryHelper itemLibraryHelper, ScenarioContext scenarioContext
      )

    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
    }

    [Given(@"the estimator takeoff a count based Item Library item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedItemLibraryItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemInFullscreen();
    }

    [Given(@"the estimator takeoff a Count based Item Library item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedItemLibraryItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemInGraphical();
    }

    [Given(@"the estimator takeoff a length based Item Library item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedItemLibraryItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemInFullscreen();
    }

    [Given(@"the estimator takeoff a Length based Item Library item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedItemLibraryItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemInGraphical();
    }

    [Given(@"the estimator takeoff multiple count based item library items")]
    public void GivenTheEstimatorTakeoffMultipleCountBasedItemLibraryItems()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
        _itemLibraryHelper.TakeoffItem(itemlibraryData[2], quantity);
        _commonHelper.CommonStepsAfterTakeoff();
      }
    }

    [Given(@"the estimator takeoff multiple instance empty size item library item")]
    public void GivenTheEstimatorTakeoffMultipleInstanceEmptySizeItemLibraryItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[7].Source);
        _itemLibraryHelper.TakeoffItem(itemlibraryData[7], quantity);
        _commonHelper.CommonStepsAfterTakeoff();
      }
    }

    [Given(@"the estimator takeoff multiple length based item library items")]
    public void GivenTheEstimatorTakeoffMultipleLengthBasedItemLibraryItems()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[3].Source);
        _itemLibraryHelper.TakeoffItem(itemlibraryData[3], quantity);
        _commonHelper.CommonStepsAfterTakeoff();
      }
    }

    [Then(@"the item is displayed in the audit trail")]
    public void ThenTheItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, itemlibraryData[13], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Length Based item is displayed in the audit trail")]
    public void ThenTheLengthBasedItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, itemlibraryData[12], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the updated item is displayed in the audit trail")]
    public void ThenTheUpdatedCountBasedItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, itemlibraryData[11], 0);
    }

    [When(@"the estimator take off a count item without drawing")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawing()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[2], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    [When(@"the estimator take off an item without drawing")]
    public void WhenTheEstimatorTakeOffAnItemWithoutDrawing()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[3].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[3], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    [Given(@"the estimator takeoff a Count based Item Library item from Favorites in Full screen Takeoff")]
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
  }
}
