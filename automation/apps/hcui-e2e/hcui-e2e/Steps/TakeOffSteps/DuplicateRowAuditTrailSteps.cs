using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.DuplicateRowAuditTrailSteps
{
  [Binding]
  public class DuplicateRowAuditTrailSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;
    private List<EstimateLineItemData> assemblyData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"));
    private List<EstimateLineItemData> auditTrailDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/UpdateAuditTrail.json"));
    private List<DefaultDrawingScales> scale = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private string countQuantity = "10";
    private int index;
    private string lengthQuantity = "12.45";
    private string wbsTag;
    public DuplicateRowAuditTrailSteps(AssertHelper assertHelper, AuditTrailPage auditTrailPage, Spinners spinner, AuditTrailHelper auditTrailHelper, WaitHelper waitHelper, WBSHelper wbsHelper, ProjectHelper projectHelper)
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _spinner = spinner;
      _auditTrailHelper = auditTrailHelper;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
      _projectHelper = projectHelper;
    }

    [Then(@"the selected row is duplicated in the Audit Trail grid")]
    public void ThenTheSelctedRowIsDuplicatedInTheAuditTrailGrid()
    {
      _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 0 }, new List<int> { 1 });
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the selected row is duplicated in audit trail with edited length and count")]
    public void ThenTheSelectedRowIsDuplicatedInAuditTrailWithEditedLengthAndCount()
    {
      _waitHelper.PowerNap();
      var _lengthAndCountAssembly = new List<EstimateLineItemData>() { auditTrailDataList[13], assemblyData[6] };
      _auditTrailHelper.VerifyMultipleDuplicateRows(_lengthAndCountAssembly);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the selected row is duplicated in audit trail with edited length and drawing")]
    public void ThenTheSelectedRowIsDuplicatedInAuditTrailWithEditedLengthAndDrawing()
    {
      _waitHelper.PowerNap();
      var _lengthBasedAssembly = new List<EstimateLineItemData>() { auditTrailDataList[12], assemblyData[13] };
      _auditTrailHelper.VerifyMultipleDuplicateRows(_lengthBasedAssembly);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the selected row is duplicated in audit trail with edited count and wbs")]
    public void ThenTheSlectedRowIsDuplicatedInAuditTrailWithEditedCountAndWbs()
    {
      _waitHelper.PowerNap();
      var _countBasedAssembly = new List<EstimateLineItemData>() { auditTrailDataList[11], assemblyData[0] };
      _auditTrailHelper.VerifyMultipleDuplicateRows(_countBasedAssembly);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator selects a single row and attempts to duplicate it")]
    public void WhenTheEstimatorSelectsASingleRowAndAttemptsToDuplicateIt()
    {
      _auditTrailPage.ClickOnLineItem(index);
      // The above method will be either removed or updated to accommodate scenarios where the application supports multi-selection.
      // This includes selecting a range of rows using Shift, selecting multiple rows using Ctrl, or selecting rows randomly.
      _auditTrailPage.ClickDuplicateButton();
      _auditTrailPage.IsDuplicateItemPanelDisplayed();
      _auditTrailHelper.DuplicateItem();

    }

    [When(@"the estimator selects a single row to duplicate and edits the count along with wbs")]
    public void WhenTheEstimatorSelectsASingleRowToDuplicateAndEditsTheCountAlongWithWbs()
    {
      _auditTrailHelper.ClickDuplicateButtonInAuditTrailForGraphical(index);
      _auditTrailPage.EnterCountForDuplicateAssembly(countQuantity);
      _waitHelper.PowerNap("large");
      _wbsHelper.SelectWbsTagOnDuplicatePanel(wbsTag);
      _auditTrailHelper.DuplicateItem();
    }

    [When(@"the estimator selects a single row to duplicate and edits the length along with Drawing")]
    public void WhenTheEstimatorSelectsASingleRowToDuplicateAndEditsTheLengthAlongWithDrawing()
    {
      _auditTrailHelper.ClickDuplicateButtonInAuditTrailForGraphical(index);
      _auditTrailPage.EnterLengthForDuplicateAssembly(lengthQuantity);
      _waitHelper.PowerNap("large");
      _auditTrailPage.SelectDrawingFromDuplicatePanelList(scale[2].oneEighthToOne);
      _auditTrailHelper.DuplicateItem();
    }

    [When(@"the estimator selects a single row to duplicate and edits the LnC")]
    public void WhenTheEstimatorSelectsASingleRowToDuplicateAndEditsTheLnc()
    {
      _auditTrailHelper.ClickDuplicateButtonInAuditTrailForGraphical(index);
      _auditTrailPage.EnterLengthForDuplicateAssembly(lengthQuantity);
      _waitHelper.PowerNap("large");
      _auditTrailPage.EnterCountForDuplicateAssembly(countQuantity);
      _auditTrailHelper.DuplicateItem();
    }
  }
}
