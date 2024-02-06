using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class TakeoffSteps
  {
    private CommonHelper _commonHelper;
    private ContentSearchHelper _contentSearchHelper;
    private TakeoffAssembliesHelper _takeoffAssembliesHelper;
    private List<EstimateLineItemData> assemblyData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"));
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));

    public TakeoffSteps(CommonHelper commonHelper, ContentSearchHelper contentSearchHelper, TakeoffAssembliesHelper takeoffAssembliesHelper)
    {
      _commonHelper = commonHelper;
      _contentSearchHelper = contentSearchHelper;
      _takeoffAssembliesHelper = takeoffAssembliesHelper;
    }

    [Given(@"the estimator has created a project, estimate and take off without drawing")]
    public void GivenTheEstimatorHasCreatedAProjectEstimateAndTakeOffWithoutDrawing()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
    }

    [When(@"the estimator take off a count based Assembly")]
    public void WhenTheEstimatorTakeOffACountBasedAssembly()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _takeoffAssembliesHelper.SearchForAssembly(contentData[4].Source, contentData[4].SearchString);
      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();
    }

    [When(@"the estimator take off a length based Assembly")]
    public void WhenTheEstimatorTakeOffALengthBasedAssembly()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _takeoffAssembliesHelper.SearchForAssembly(assemblyData[1].Source, assemblyData[1].SearchString);
      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();
    }

    [When(@"the estimator take off a LnC Assembly")]
    public void WhenTheEstimatorTakeOffALnCAssembly()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _takeoffAssembliesHelper.SearchForAssembly(assemblyData[4].Source, assemblyData[4].SearchString);
      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();
    }
  }
}
