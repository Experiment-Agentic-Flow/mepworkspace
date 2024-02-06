using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomAssembly;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Helpers.Takeoff.EstimateAssemblies;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class Favorites_TradeSevice_CustomAssembly_Steps
  {
    private ContentSearchHelper _contentSearchHelper;
    private CommonHelper _commonHelper;
    private CustomAssemblyHelper _customAssemblyHelper;
    private ScenarioContext _scenarioContext;
    private TakeoffAssembliesHelper _takeoffAssembliesHelper;
    private TakeoffEstimateAssembliesHelper _takeoffEstimateAssembliesHelper;

    private string quantity = "  10  ";

    private EstimateLineItemData count_Assembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[0];
    private EstimateLineItemData lncAssembly02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[5];
    private EstimateLineItemData length_Assembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[1];
    private EstimateLineItemData length_Assembly_02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[2];
    private EstimateLineItemData lncAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[4];
    private EstimateLineItemData naElecAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];

    public Favorites_TradeSevice_CustomAssembly_Steps(ContentSearchHelper contentSearchHelper, CommonHelper commonHelper, CustomAssemblyHelper customAssemblyHelper,
      TakeoffAssembliesHelper takeoffAssembliesHelper, TakeoffEstimateAssembliesHelper takeoffEstimateAssembliesHelper, ScenarioContext scenarioContext)
    {
      _contentSearchHelper = contentSearchHelper;
      _commonHelper = commonHelper;
      _customAssemblyHelper = customAssemblyHelper;
      _scenarioContext = scenarioContext;
      _takeoffAssembliesHelper = takeoffAssembliesHelper;
      _takeoffEstimateAssembliesHelper = takeoffEstimateAssembliesHelper;
    }

    [When(@"the estimator choose to take off a count only Assembly and count based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACountOnlyAssemblyAndCountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(naElecAssembliesContent.Source, naElecAssembliesContent.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(naElecAssembliesContent, quantity, true);
    }

    [When(@"the estimator choose to take off a count only Assembly and length based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACountOnlyAssemblyAndLengthBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(count_Assembly.Source, count_Assembly.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(lncAssembly02, quantity, true);
    }

    [When(@"the estimator takeoff after adding a length based Favorites item to a Length only assembly")]
    public void WhenTheEstimatorChooseToTakeOffACustomLengthOnlyAssemblyAndLengthBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(length_Assembly.Source, length_Assembly.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(length_Assembly, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom LnC assembly and count based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyAndCountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(length_Assembly_02.Source, length_Assembly_02.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(length_Assembly_02, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom LnC assembly with a count based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyWithACountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(lncAssembly.Source, lncAssembly.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(lncAssembly, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom LnC assembly with a length based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyWithALengthBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(lncAssembly.Source, lncAssembly.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(lncAssembly, quantity, true);
    }

    [Given(@"the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff")]
    [When(@"the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedTradeServiceFromFavoritesInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInFullscreen();
    }

    [Given(@"the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff")]
    [When(@"the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceFromFavoritesInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInFullscreen();
    }
  }
}
