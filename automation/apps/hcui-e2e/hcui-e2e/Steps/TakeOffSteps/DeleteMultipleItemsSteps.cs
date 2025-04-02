

using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.GraphicalTakeOff;
using MEP.automation.core.Helpers;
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
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private WaitHelper _waitHelper;
    public DeleteMultipleItemsSteps(CommonHelper commonHelper, AuditTrailHelper auditTrailHelper,AuditTrailPage auditTrailPage,ProjectHelper projectHelper, WaitHelper waitHelper, GraphicalTakeOffPage graphicalTakeOffPage)
    {
      _commonHelper = commonHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _projectHelper = projectHelper;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _waitHelper = waitHelper;
    }
    [Given("The estimator creates an estimate with items")]
    public void GivenTheEstimatorCreatesAnEstimateWithItems()
    {
      _commonHelper.CommonStepsToCreateEstimateWithCustomAndLibraryItems();
    }

    [When("The estimator selects and delete multiple items in the audit trail")]
    public void WhenTheEstimatorSelectsAndDeleteMultipleItemsInTheAuditTrail()
    {
      _auditTrailHelper.DeleteItemsFromAuditTrail(3);
    }

    [When(@"The estimator selects and delete multiple items from graphical takeoff in the audit trail")]
    public void WhenTheEstimatorSelectsAndDeleteMultipleItemsFromGraphicalTakeoffInTheAuditTrail()
    {
      _graphicalTakeOffPage.MoveSplitGutterIcon();
      _waitHelper.PowerNap("xlarge");
      _auditTrailHelper.DeleteItemsFromAuditTrail(3);
    }

    [Then("The selected items should be deleted")]
    public void ThenTheSelectedItemsShouldBeDeleted()
    {
      Assert.Equal(0, _auditTrailPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
    }

  }
}
