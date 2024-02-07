using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.EditAssembly;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.TestData;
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
  public class Assembly_Edit_After_Takeoff_Steps
  {
    private AssertHelper _assertHelper;
    private EditAssemblyHelper _editAssemblyHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private string countQuantity = "  20  ";
    private string lengthQuantity = "  20  ";
    private string lncQuantity = "  20  ";

    private EstimateLineItemData EditedCountAssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[32];
    private EstimateLineItemData EditedLengthAssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[33];
    private EstimateLineItemData EditedLnCAssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[34];

    public Assembly_Edit_After_Takeoff_Steps(AssertHelper assertHelper, EditAssemblyHelper editAssemblyHelper,
        ProjectHelper projectHelper, ScenarioContext scenarioContext)
    {
      _assertHelper = assertHelper;
      _editAssemblyHelper = editAssemblyHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator edits the count in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheCountInTheEditTakeoffAssemblySlider()
    {
      _editAssemblyHelper.EditAssemblyCount(countQuantity, 0, "Count Based");
    }

    [When(@"the estimator edits the length in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheLengthInTheEditTakeoffAssemblySlider()
    {
      _editAssemblyHelper.EditAssemblyCount(lengthQuantity, 0, "Length Based");
    }

    [When(@"the estimator edits the length and count in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheLengthAndCountInTheEditTakeoffAssemblySlider()
    {
      _editAssemblyHelper.EditAssemblyCount(lncQuantity, 0, "LnC");
    }

    [Then(@"the edited count only assembly is displayed in the audit trail")]
    public void ThenTheEditedCountOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, EditedCountAssemblyContent, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the edited length only assembly is displayed in the audit trail")]
    public void ThenTheEditedLenghtOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, EditedLengthAssemblyContent, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the edited LnC assembly is displayed in the audit trail")]
    public void ThenTheEditedLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, EditedLnCAssemblyContent, 0);
      _projectHelper.DeleteAllProjects();
    }
  }
}
