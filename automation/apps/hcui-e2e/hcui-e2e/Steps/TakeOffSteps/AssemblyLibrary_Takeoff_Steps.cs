using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class AssemblyLibrary_Takeoff_Steps
  {
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private AssembliesHelper _assembliesHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private EstimateLineItemData AssemblyLibraryContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[31];

    public AssemblyLibrary_Takeoff_Steps(AssembliesHelper assembliesHelper, CommonHelper commonHelper, AssertHelper assertHelper, ScenarioContext scenarioContext)
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _assembliesHelper = assembliesHelper;
    }

    [Given(@"the estimator navigates to Assembly Library and creates a new assembly library")]
    public void GivenTheEstimatorNavigatesToAssemblyLibraryAndCreatesANewAssemblyLibrary()
    {
      _commonHelper.CommonStepsBeforeTakeoffAssemblyLibrary();
    }

    [When(@"the estimator searches and takeoff an assembly library")]
    public void WhenTheEstimatorSearchesAndTakeoffAnAssemblyLibrary()
    {
      _assembliesHelper.SearchForAssembly(AssemblyLibraryContent.Source, AssemblyLibraryContent.SearchString);
      _commonHelper.Takeoff(AssemblyLibraryContent, AssemblyLibraryContent.Quantity, true);
    }

    [Then(@"the assembly library is displayed in the audit trail")]
    public void ThenTheAssemblyLibraryIsDisplayedInTheAuditTrail()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, AssemblyLibraryContent, 0);
      _commonHelper.CommonStepsAfterTakeoffAssemblyLibrary();
    }
  }
}
