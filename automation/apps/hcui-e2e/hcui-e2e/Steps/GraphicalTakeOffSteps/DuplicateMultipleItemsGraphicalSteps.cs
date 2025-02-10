using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.GraphicalTakeOffSteps
{
  [Binding]
  public class DuplicateMultipleItemsGraphicalSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private CommonHelper _commonHelper;
    private ProjectHelper _projectHelper;
    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    public DuplicateMultipleItemsGraphicalSteps(AssertHelper assertHelper, AuditTrailHelper auditTrailHelper, CommonHelper commonHelper, ProjectHelper projectHelper)
    {
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _commonHelper = commonHelper;
      _projectHelper = projectHelper;
    }

    [Given(@"the estimator takeoff a Count based Item Library item in Graphical Takeoff with WBS data")]
    public void GivenTheEstimatorTakeoffACountBasedItemLibraryItemInGraphicalTakeoffWithWBSData()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemInGraphical(true, true);
    }

    [Given(@"the estimator takeoff a Length only Assembly in Graphical Takeoff with WBS data")]
    public void GivenTheEstimatorTakeoffALengthOnlyAssemblyInGraphicalTakeoffWithWBSData()
    {
      _commonHelper.CommonStepsToTakeoffLengthOnlyAssemblyWithMultipleDrawingsInGraphical(true, false);
    }

    [Given(@"the estimator takeoff a Length based Item Library item in Graphical Takeoff with WBS data")]
    public void GivenTheEstimatorTakeoffALengthBasedItemLibraryItemInGraphicalTakeoffWithWBSData()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemInGraphical(true, true);
    }

    [Given(@"the estimator takeoff a Count only Assembly item in Graphical Takeoff with WBS data")]
    public void GivenTheEstimatorTakeoffACountOnlyAssemblyItemInGraphicalTakeoffWithWBSData()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInGraphical(_countBasedAssembly.Source, _countBasedAssembly.SearchString, true, false);
    }

    [When(@"the estimator selects all items to multi duplicate with existing WBS")]
    public void WhenTheEstimatorSelectsAllItemsToMultiDuplicateWithExistingWBS()
    {
      _auditTrailHelper.MultiDuplicateSelectedItemsInAuditTrail(2);
    }

    [Then(@"the selected items are duplicated in audit trail")]
    public void ThenTheSelectedItemsAreDuplicatedInAuditTrail()
    {
      _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 2 }, new List<int> { 0 });
      _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 3 }, new List<int> { 1 });
      _projectHelper.DeleteAllProjects();
    }
  }
}
