using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Pages.NavigationMenu;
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
    private AssembliesHelper _assembliesHelper;
    private NavigationMenuPage _navigationMenuPage;
    private List<EstimateLineItemData> assemblyData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"));
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));

    public TakeoffSteps(CommonHelper commonHelper, AssembliesHelper assembliesHelper, NavigationMenuPage navigationMenuPage)
    {
      _commonHelper = commonHelper;
      _assembliesHelper = assembliesHelper;
      _navigationMenuPage = navigationMenuPage;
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
      _assembliesHelper.SearchForAssembly(contentData[4].Source, contentData[4].SearchString);
      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();
    }

    [When(@"the estimator take off a length based Assembly")]
    public void WhenTheEstimatorTakeOffALengthBasedAssembly()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.SearchForAssembly(assemblyData[1].Source, assemblyData[1].SearchString);
      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();
    }

    [When(@"the estimator take off a LnC Assembly")]
    public void WhenTheEstimatorTakeOffALnCAssembly()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.SearchForAssembly(assemblyData[4].Source, assemblyData[4].SearchString);
      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();
    }

    [Given(@"the estimator navigates to takeoff")]
    public void GivenTheEstimatorNavigatesToTakeoff()
    {
      _navigationMenuPage.ClickTakeoffLink();
    }
  }
}
