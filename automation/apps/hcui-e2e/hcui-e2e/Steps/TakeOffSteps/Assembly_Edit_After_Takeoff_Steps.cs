using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Helpers.Takeoff.EstimateAssemblies;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData;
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
  public class Assembly_Edit_After_Takeoff_Steps
  {
    private AssembliesHelper _assembliesHelper;
    private EstimateAssembliesHelper _estimateAssembliesHelper;
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private CommonHelper _commonHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private string _scenarioRegionIndustry;

    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public Assembly_Edit_After_Takeoff_Steps(
       ProjectHelper projectHelper, ScenarioContext scenarioContext,
     AssertHelper assertHelper, AuditTrailPage auditTrailPage, AssembliesHelper assembliesHelper, EstimateAssembliesHelper estimateAssembliesHelper,
     Spinners spinner, CommonHelper commonHelper
     )

    {
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _estimateAssembliesHelper = estimateAssembliesHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinner;
    }

    [Then(@"the edited count only assembly is displayed in the audit trail")]
    public void ThenTheEditedCountOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[7].Message);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[27], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the edited count only assembly is displayed in Estimate Assemblies")]
    public void ThenTheEditedCountOnlyAssemblyIsDisplayedInEstimateAssemblies()
    {
      _auditTrailPage.ClickEstimateAssembliesLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assertHelper.AssertEstimateAssembliesGrid(contentData[38].AssemblyDescription + " Custom");
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the edited length only assembly is displayed in the audit trail")]
    public void ThenTheEditedLenghtOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[7].Message);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[28], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the edited LnC assembly is displayed in the audit trail")]
    public void ThenTheEditedLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[7].Message);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[29], 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the estimate assembly is displayed in audit trail grid")]
    public void ThenTheEstimateAssemblyIsDisplayedInAuditTrailGrid()
    {
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[14].Message);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[39], 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator take off the edited count only assembly from estimate assembly tab")]
    public void WhenTheEstimatorTakeOffTheEditedCountOnlyAssemblyFromEstimateAssemblyTab()
    {
      _estimateAssembliesHelper.CommonStepsBeforeTakeoffEstimateAssembly();
      _estimateAssembliesHelper.TakeoffEstimateAssemblies(contentData[39], contentData[39].Quantity, true, false);
    }

    [When(@"the estimator edits the count in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheCountInTheEditTakeoffAssemblySlider()
    {
      _assembliesHelper.EditAssemblyQuantity(contentData[27].Quantity, 0, contentData[27].MeasureType);
    }

    [Given(@"the estimator edits the How Many of first item in the edit takeoff assembly slider")]
    [When(@"the estimator edits the How Many of first item in the edit takeoff assembly slider")]
    public void WhenTheEstimatorEditsTheHowManyOfFirstItemInTheEditTakeoffAssemblySlider()
    {
      _assembliesHelper.OpenAssemblyInSlider(0);
      _assembliesHelper.EditAssemblyHowMany(contentData[38].HowMany);
      _commonHelper.CommonStepsAfterEditingAssemblyAfterTakeoff();
    }

    [Given(@"the estimator edits the assembly in the edit takeoff assembly slider")]
    public void GivenTheEstimatorEditsTheAssemblyInTheEditTakeoffAssemblySlider()
    {
      _assembliesHelper.OpenAssemblyInSlider(0);
      _assembliesHelper.EditAssemblyHowMany(contentData[38].HowMany);
      _commonHelper.CommonStepsAfterEditingAssemblyAfterTakeoff();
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
      _assembliesHelper.OpenAssemblyInSlider(0, true);
    }
  }
}
