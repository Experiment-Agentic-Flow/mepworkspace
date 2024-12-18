using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.AuditTrail;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using System.Collections.Generic;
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
    private string countQuantity = "10";
    private string drawing;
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

    [When(@"the estimator selects a single row and attempts to duplicate it")]
    public void WhenTheEstimatorSelectsASingleRowAndAttemptsToDuplicateIt()
    {
      _auditTrailPage.ClickOnLineItem(index);
      // The above method will be either removed or updated to accommodate scenarios where the application supports multi-selection.
      // This includes selecting a range of rows using Shift, selecting multiple rows using Ctrl, or selecting rows randomly.
      _auditTrailPage.ClickDuplicateButton();
      _auditTrailPage.IsDuplicateItemPanelDisplayed();
      _auditTrailPage.ClickDuplicateTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.IsGreenToastDisplayed();
    }

    [When(@"the estimator selects a single row to duplicate and edits the count along with wbs")]
    public void WhenTheEstimatorSelectsASingleRowToDuplicateAndEditsTheCountAlongWithWbs()
    {
      _auditTrailHelper.ClickDuplicateButtonForGraphicalTakeoff(index);
      _auditTrailHelper.EditCountForADuplicateAssembly(countQuantity);
      _waitHelper.PowerNap("large");
      _wbsHelper.SelectWbsTagOnDuplicatePanel(wbsTag);
      _auditTrailPage.ClickDuplicateTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.IsGreenToastDisplayed();
    }

    [When(@"the estimator selects a single row to duplicate and edits the length along with Drawing")]
    public void WhenTheEstimatorSelectsASingleRowToDuplicateAndEditsTheLengthAlongWithDrawing()
    {
      _auditTrailHelper.ClickDuplicateButtonForGraphicalTakeoff(index);
      _auditTrailHelper.EditLengthForADuplicateAssembly(lengthQuantity);
      _waitHelper.PowerNap("large");
      _auditTrailHelper.SelectDrawingFromDuplicateAssembly(drawing);
      _auditTrailPage.ClickDuplicateTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.IsGreenToastDisplayed();
    }

    [When(@"the estimator selects a single row to duplicate and edits the LnC")]
    public void WhenTheEstimatorSelectsASingleRowToDuplicateAndEditsTheLnc()
    {
      _auditTrailHelper.ClickDuplicateButtonForGraphicalTakeoff(index);
      _auditTrailHelper.EditLengthForADuplicateAssembly(lengthQuantity);
      _waitHelper.PowerNap("large");
      _auditTrailHelper.EditCountForADuplicateAssembly(countQuantity);
      _auditTrailPage.ClickDuplicateTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("xlarge");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.IsGreenToastDisplayed();
    }
  }
}
