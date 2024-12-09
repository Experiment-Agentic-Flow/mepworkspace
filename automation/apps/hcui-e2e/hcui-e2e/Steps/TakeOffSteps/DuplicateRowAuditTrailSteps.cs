using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Pages.AuditTrail;
using MEP.automation.core.Pages;
using System.Collections.Generic;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.DuplicateRowAuditTrailSteps
{
  [Binding]
  public class DuplicateRowAuditTrailSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private Spinners _spinner;
    private int index = 0;

    public DuplicateRowAuditTrailSteps(AssertHelper assertHelper, AuditTrailPage auditTrailPage, Spinners spinner)
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _spinner = spinner;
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

    [Then(@"the selcted row is duplicated in the Audit Trail grid")]
    public void ThenTheSelctedRowIsDuplicatedInTheAuditTrailGrid()
    {
      _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 0 }, new List<int> { 1 });
    }
  }
}
