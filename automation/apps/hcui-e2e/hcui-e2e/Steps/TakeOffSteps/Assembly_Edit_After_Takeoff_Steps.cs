using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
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
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public Assembly_Edit_After_Takeoff_Steps(
        ProjectHelper projectHelper, ScenarioContext scenarioContext,
      AssertHelper assertHelper, AuditTrailPage auditTrailPage, AssembliesHelper assembliesHelper
      )

    {
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Then(@"the edited count only assembly is displayed in the audit trail")]
    public void ThenTheEditedCountOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[7].Message);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[27], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the edited length only assembly is displayed in the audit trail")]
    public void ThenTheEditedLenghtOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[7].Message);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[28], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the edited LnC assembly is displayed in the audit trail")]
    public void ThenTheEditedLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[7].Message);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[29], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the quantity input fields are disabled")]
    public void ThenTheQuantityInputFieldsAreDisabled()
    {
      _assembliesHelper.ValidateInputFieldsDisabled();
    }

    [Then(@"the values can only be edited on drawing message is displayed")]
    public void ThenTheValuesCanOnlyBeEditedOnDrawingMessageIsDisplayed()
    {
      _assembliesHelper.ValidateTheValuesCanOnlyBeEditedOnDrawingMessageIsDisplayed();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator edits the count in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheCountInTheEditTakeoffAssemblySlider()
    {
      _assembliesHelper.EditAssemblyQuantity(contentData[27].Quantity, 0, contentData[27].MeasureType);
    }

    [When(@"the estimator edits the length and count in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheLengthAndCountInTheEditTakeoffAssemblySlider()
    {
      _assembliesHelper.EditAssemblyQuantity(contentData[29].Quantity, 0, contentData[29].MeasureType);
    }

    [When(@"the estimator edits the length in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheLengthInTheEditTakeoffAssemblySlider()
    {
      _assembliesHelper.EditAssemblyQuantity(contentData[28].Quantity, 0, contentData[28].MeasureType);
    }

    [When(@"the estimator opens the edit takeoff assembly slider")]
    public void WhenTheEstimatorOpensTheEditTakeoffAssemblySlider()
    {
      _assembliesHelper.OpenAssemblyInSlider(0);
    }
  }
}
