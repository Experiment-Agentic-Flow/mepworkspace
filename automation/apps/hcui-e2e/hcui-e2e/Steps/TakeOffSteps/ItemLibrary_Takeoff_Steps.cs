using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Helpers.Takeoff.Assemblies;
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
    private ContentSearchHelper _contentSearchHelper;
    private TakeoffAssembliesHelper _takeoffAssembliesHelper;
    private ItemHelper _itemHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private string _scenarioRegionIndustry;
    private TakeoffItemLibraryHelper _takeoffItemLibraryHelper;
    private string quantity = "10";

    public ItemLibrary_Takeoff_Steps(
       ItemHelper ItemHelper,
      AssertHelper assertHelper,
      CommonHelper commonHelper, Spinners spinners,
      TakeoffAssembliesHelper takeoffAssembliesHelper,
      ItemLibraryHelper itemLibraryHelper, ProjectHelper projectHelper,
     ContentSearchHelper contentSearchHelper,
     TakeoffItemLibraryHelper takeoffItemLibraryHelper,
     ScenarioContext scenarioContext
      )

    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _contentSearchHelper = contentSearchHelper;
      _itemHelper = ItemHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
      _takeoffItemLibraryHelper = takeoffItemLibraryHelper;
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
        _takeoffItemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
        _itemHelper.TakeoffItem(itemlibraryData[2], quantity);
        _commonHelper.CommonStepsAfterTakeoffAssembly();
      }
    }

    [Given(@"the estimator takeoff multiple instance empty size item library item")]
    public void GivenTheEstimatorTakeoffMultipleInstanceEmptySizeItemLibraryItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _takeoffItemLibraryHelper.SearchForItemLibrary(itemlibraryData[7].Source);
        _itemHelper.TakeoffItem(itemlibraryData[7], quantity);
        _commonHelper.CommonStepsAfterTakeoffAssembly();
      }
    }

    [Given(@"the estimator takeoff multiple length based item library items")]
    public void GivenTheEstimatorTakeoffMultipleLengthBasedItemLibraryItems()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _takeoffItemLibraryHelper.SearchForItemLibrary(itemlibraryData[3].Source);
        _itemHelper.TakeoffItem(itemlibraryData[3], quantity);
        _commonHelper.CommonStepsAfterTakeoffAssembly();
      }
    }

    [Then(@"the item is displayed in the audit trail")]
    public void ThenTheItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, itemlibraryData[2], 0);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the Length Based item is displayed in the audit trail")]
    public void ThenTheLengthBasedItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, itemlibraryData[3], 0);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator take off a count item without drawing")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawing()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _takeoffItemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
      _itemHelper.TakeoffItem(itemlibraryData[2], quantity);
      _commonHelper.CommonStepsAfterTakeoffAssembly();
    }

    [When(@"the estimator take off an item without drawing")]
    public void WhenTheEstimatorTakeOffAnItemWithoutDrawing()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _takeoffItemLibraryHelper.SearchForItemLibrary(itemlibraryData[3].Source);
      _itemHelper.TakeoffItem(itemlibraryData[3], quantity);
      _commonHelper.CommonStepsAfterTakeoffAssembly();
    }
  }
}
