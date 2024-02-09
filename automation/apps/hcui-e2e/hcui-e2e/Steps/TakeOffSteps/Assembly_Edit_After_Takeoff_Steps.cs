using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.EditAssembly;
using hcui_e2e.Pages.AuditTrail;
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
    private AuditTrailPage _auditTrailPage;
    private EditAssemblyHelper _editAssemblyHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public Assembly_Edit_After_Takeoff_Steps(AssertHelper assertHelper, AuditTrailPage auditTrailPage, EditAssemblyHelper editAssemblyHelper,
        ProjectHelper projectHelper, ScenarioContext scenarioContext)
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _editAssemblyHelper = editAssemblyHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator edits the count in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheCountInTheEditTakeoffAssemblySlider()
    {
      _editAssemblyHelper.EditAssemblyQuantity(contentData[32].Quantity, 0, contentData[32].MeasureType);
    }

    [When(@"the estimator edits the length in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheLengthInTheEditTakeoffAssemblySlider()
    {
      _editAssemblyHelper.EditAssemblyQuantity(contentData[33].Quantity, 0, contentData[33].MeasureType);
    }

    [When(@"the estimator edits the length and count in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheLengthAndCountInTheEditTakeoffAssemblySlider()
    {
      _editAssemblyHelper.EditAssemblyQuantity(contentData[34].Quantity, 0, contentData[34].MeasureType);
    }

    [Then(@"the edited count only assembly is displayed in the audit trail")]
    public void ThenTheEditedCountOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[7].Message);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[32], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the edited length only assembly is displayed in the audit trail")]
    public void ThenTheEditedLenghtOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[7].Message);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[33], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the edited LnC assembly is displayed in the audit trail")]
    public void ThenTheEditedLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[7].Message);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[34], 0);
      _projectHelper.DeleteAllProjects();
    }
  }
}
