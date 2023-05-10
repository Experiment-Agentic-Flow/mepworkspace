using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using hcui_e2e.Helpers.AssertHelper;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class EditAuditTrail_Steps
  {
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private CustomItemsData _editCountItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[0];
    private CustomItemsData _editLengthItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[1];
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private string countQuantity = "  10  ";
    private string lengthQuantity = "12.55";

    public EditAuditTrail_Steps(AssertHelper AssertHelper, AuditTrailHelper auditTrailHelper, ProjectHelper projectHelper, ScenarioContext scenarioContext)
    {
      _assertHelper = AssertHelper;
      _auditTrailHelper = auditTrailHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Then(@"the count based custom item after the edit is displayed in audit trail grid")]
    public void ThenTheCountBasedCustomItemAfterTheEditIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editCountItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length based custom item after the edit is displayed in audit trail grid")]
    public void ThenTheLengthBasedCustomItemAfterTheEditIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editLengthItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator edits the quantity of the count based custom item")]
    public void WhenTheEstimatorEditsTheQuantityOfTheCountBasedCustomItem()
    {
      _auditTrailHelper.EditCountQuantityFromAuditTrail(countQuantity, 0);
    }

    [When(@"the estimator edits the quantity of the length based custom item")]
    public void WhenTheEstimatorEditsTheQuantityOfTheLengthBasedCustomItem()
    {
      _auditTrailHelper.EditLengthQuantityFromAuditTrail(lengthQuantity, 0);
    }
  }
}
