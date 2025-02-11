

using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.AuditTrail;
using MEP.automation.project.Helper;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class DeleteMultipleItemsSteps
  {
    private CommonHelper _commonHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ProjectHelper _projectHelper;
    public DeleteMultipleItemsSteps(CommonHelper commonHelper, AuditTrailHelper auditTrailHelper,AuditTrailPage auditTrailPage,ProjectHelper projectHelper)
    {
      _commonHelper = commonHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _projectHelper = projectHelper;
    }
    [Given("The estimator creates an estimate with items")]
    public void GivenTheEstimatorCreatesAnEstimateWithItems()
    {
      _commonHelper.CommonStepsToCreateEstimateWithCustomAndLibraryItems();
    }

    [When("The estimator selects and delete multiple items in the audit trail")]
    public void WhenTheEstimatorSelectsAndDeleteMultipleItemsInTheAuditTrail()
    {
      _auditTrailHelper.DeleteMultipleItemsFromAuditTrail(3);
    }

    [Then("The selected items should be deleted")]
    public void ThenTheSelectedItemsShouldBeDeleted()
    {
      Assert.Equal(0, _auditTrailPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
    }

  }
}
