using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Helpers.Takeoff.EstimateAssemblies;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.TestData;
using MEP.automation.assemblyLibrary.Helpers;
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
  public class Favorites_TradeSevice_CustomAssembly_Steps
  {
    private AssembliesHelper _assembliesHelper;
    private CommonHelper _commonHelper;
    private EstimateAssembliesHelper _estimateAssembliesHelper;
    private Helpers.AssertHelper.AssertHelper _assertHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private string _scenarioRegionIndustry;

    private string quantity = "  10  ";
    private int newFavoritesIndex = 1;

    private EstimateLineItemData count_Assembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\customAssembly\Assemblies.json"))[0];
    private EstimateLineItemData length_Assembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\customAssembly\Assemblies.json"))[1];
    private EstimateLineItemData length_Assembly_02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\customAssembly\Assemblies.json"))[2];
    private EstimateLineItemData lncAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\customAssembly\Assemblies.json"))[4];
    private EstimateLineItemData lncAssembly02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\customAssembly\Assemblies.json"))[5];
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\ContentSearch.json"));

    public Favorites_TradeSevice_CustomAssembly_Steps(
      AssembliesHelper assembliesHelper, EstimateAssembliesHelper estimateAssembliesHelper,
      CommonHelper commonHelper, Spinners spinners,
      Helpers.AssertHelper.AssertHelper assertHelper,
      ProjectHelper projectHelper,
      ScenarioContext scenarioContext
      )
    {
      _commonHelper = commonHelper;
      _scenarioContext = scenarioContext;
      _assembliesHelper = assembliesHelper;
      _estimateAssembliesHelper = estimateAssembliesHelper;
      _assertHelper = assertHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
    }

    [When(@"the estimator choose to take off a count only Assembly and count based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACountOnlyAssemblyAndCountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.CommonStepsToSearchForAssemblies(contentData[4].Source, contentData[4].SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddFavoriteToEstimateAssemblies();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(contentData[4], quantity, true);
    }

    [When(@"the estimator choose to take off a count only Assembly and length based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACountOnlyAssemblyAndLengthBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.CommonStepsToSearchForAssemblies(count_Assembly.Source, count_Assembly.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddFavoriteToEstimateAssemblies();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(lncAssembly02, quantity, true);
    }

    [When(@"the estimator takeoff after adding a length based Favorites item to a Length only assembly")]
    public void WhenTheEstimatorChooseToTakeOffACustomLengthOnlyAssemblyAndLengthBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.CommonStepsToSearchForAssemblies(length_Assembly.Source, length_Assembly.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddFavoriteToEstimateAssemblies();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(length_Assembly, quantity, true);
    }

    [When(@"the estimator takeoff after adding a length based new Favorites item to a Length only assembly")]
    public void WhenTheEstimatorTakeoffAfterAddingALengthBasedNewFavoritesItemToALengthOnlyAssembly()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.CommonStepsToSearchForAssemblies(length_Assembly.Source, length_Assembly.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddFavoriteToEstimateAssemblies(newFavoritesIndex);

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(length_Assembly, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom LnC assembly and count based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyAndCountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.CommonStepsToSearchForAssemblies(length_Assembly_02.Source, length_Assembly_02.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddFavoriteToEstimateAssemblies();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(length_Assembly_02, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom LnC assembly with a count based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyWithACountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.CommonStepsToSearchForAssemblies(lncAssembly.Source, lncAssembly.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddFavoriteToEstimateAssemblies();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(lncAssembly, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom LnC assembly with a length based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyWithALengthBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _assembliesHelper.CommonStepsToSearchForAssemblies(lncAssembly.Source, lncAssembly.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddFavoriteToEstimateAssemblies();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(lncAssembly, quantity, true);
    }

    [Given(@"the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedTradeServiceFromFavoritesInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInFullscreen();
    }

    [Given(@"the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceFromFavoritesInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInFullscreen();
    }

    [When(@"the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff")]
    public void WhenTheEstimatorTakeoffACountBasedTradeServiceItemFromFavoritesInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInFullscreen(true);
    }

    [When(@"the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff")]
    public void WhenTheEstimatorTakeoffALengthBasedTradeServiceItemFromFavoritesInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInFullscreen(true);
    }

    [Then(@"the favorite Trade Service item is displayed in the audit trail")]
    public void ThenTheFavoriteTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[5], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the favorite length based Trade Service item is displayed in the audit trail")]
    public void ThenTheNewFavoriteLengthBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, contentData[9], 0);
    }
  }
}
