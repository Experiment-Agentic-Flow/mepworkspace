using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.TestData;
using MEP.automation.assemblyLibrary.Helpers.Assemblies;
using MEP.automation.assemblyLibrary.TestData.AssembliesData;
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
  public class AssemblyLibrary_Takeoff_Steps
  {
    private AssembliesData _assembliesData = AssembliesData.LoadFromJsonFile(@"../../../TestData/Assemblies/AssembliesData.json");
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private ContentSearchHelper _contentSearchHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private EstimateLineItemData AssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[28];
    private string quantity = "2";

    public AssemblyLibrary_Takeoff_Steps(NavigationMenuPage navigationMenuPage, AssembliesHelper assembliesHelper, ContentSearchHelper contentSearchHelper, CommonHelper commonHelper, AssertHelper assertHelper, ScenarioContext scenarioContext)
    {
      _assertHelper = assertHelper;
      _assembliesHelper = assembliesHelper;
      _commonHelper = commonHelper;
      _contentSearchHelper = contentSearchHelper;
      _navigationMenuPage = navigationMenuPage;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Given(@"the estimator navigates to Assembly Library")]
    public void GivenTheEstimatorNavigatesToAssemblyLibrary()
    {
      _navigationMenuPage.ClickAssemblyLibraryLink();
    }

    [Given(@"the estimator creates a new assembly")]
    public void GivenTheEstimatorCreatesANewAssembly()
    {
      _assembliesHelper.CreateAssemblyInEstimation(_assembliesData.folderUniqueName, 0, _assembliesData.assemblyNameHCUI, _assembliesData.itemName);
    }

    [When(@"the estimator searches and takeoff an assembly")]
    public void WhenTheEstimatorSearchesAndTakeoffAnAssembly()
    {
      _contentSearchHelper.SearchForAssembly(AssemblyContent.Source, AssemblyContent.SearchString);
      _contentSearchHelper.TakeoffContent(AssemblyContent, quantity, true);
    }

    [Then(@"the assembly is displayed in the audit trail")]
    public void ThenTheAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, AssemblyContent, 0);
      _commonHelper.CommonStepsAfterTakeoffAssemblyLibrary();
    }
  }
}
