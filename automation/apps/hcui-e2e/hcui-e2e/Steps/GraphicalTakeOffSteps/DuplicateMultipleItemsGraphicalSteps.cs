using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Pages.AuditTrail;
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
        private AuditTrailPage _auditTrailPage;
        private AssertHelper _assertHelper;
        private AuditTrailHelper _auditTrailHelper;
        private CommonHelper _commonHelper;
        private GraphicalTakeOffHelper _graphicalTakeOffHelper;
        private ProjectHelper _projectHelper;
        string _scenarioRegionIndustry;
        private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
        private EstimateLineItemData _naElecItem_lengthBased_updatedWBS = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[17];
        private EstimateLineItemData _lengthAndCountBasedAssembly_updatedWBS = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[77];
    public DuplicateMultipleItemsGraphicalSteps(AuditTrailPage auditTrailPage, AssertHelper assertHelper, AuditTrailHelper auditTrailHelper, CommonHelper commonHelper, GraphicalTakeOffHelper graphicalTakeOffHelper, ProjectHelper projectHelper)
        {
            _auditTrailPage = auditTrailPage;
            _assertHelper = assertHelper;
            _auditTrailHelper = auditTrailHelper;
            _commonHelper = commonHelper;
            _graphicalTakeOffHelper = graphicalTakeOffHelper;
            _projectHelper = projectHelper;
        }

        [Given(@"the estimator takeoff a Count based Item Library item in Graphical Takeoff with WBS data")]
        public void GivenTheEstimatorTakeoffACountBasedItemLibraryItemInGraphicalTakeoffWithWBSData()
        {
            _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemInGraphical(true);
        }

        [Given(@"the estimator takeoff a Length only Assembly in Graphical Takeoff with WBS data")]
        public void GivenTheEstimatorTakeoffALengthOnlyAssemblyInGraphicalTakeoffWithWBSData()
        {
            _commonHelper.CommonStepsToTakeoffLengthOnlyAssemblyWithMultipleDrawingsInGraphical(true, false);
        }

        [Given(@"the estimator takeoff a Length based Item Library item in Graphical Takeoff with WBS data")]
        public void GivenTheEstimatorTakeoffALengthBasedItemLibraryItemInGraphicalTakeoffWithWBSData()
        {
            _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemInGraphical(true);
        }

        [Given(@"the estimator takeoff a Count only Assembly item in Graphical Takeoff with WBS data")]
        public void GivenTheEstimatorTakeoffACountOnlyAssemblyItemInGraphicalTakeoffWithWBSData()
        {
            _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInGraphical(_countBasedAssembly.Source, _countBasedAssembly.SearchString, true, false);
        }

        [Given(@"the estimator takeoff a Length and Count Assembly item in Graphical Takeoff with WBS data")]
        public void GivenTheEstimatorTakeoffALengthAndCountAssemblyItemInGraphicalTakeoffWithWBSData()
        {
            _commonHelper.CommonStepsToTakeoffALengthAndCountAssemblyInGraphical(false);
        }

        [When(@"the estimator selects all items to multi duplicate with existing WBS")]
        public void WhenTheEstimatorSelectsAllItemsToMultiDuplicateWithExistingWBS()
        {
            _auditTrailHelper.MultiDuplicateSelectedItemsInAuditTrail(2);
        }

        [When(@"the estimator selects all items to multi duplicate with new WBS in graphical")]
        public void WhenTheEstimatorSelectsAllItemsToMultiDuplicateWithNewWBSInGraphical()
        {
            _auditTrailHelper.MultiDuplicateSelectedItemsInAuditWithNewWBS(2, "newWbs", true);
        }


    [Then(@"the selected items are duplicated in audit trail")]
        public void ThenTheSelectedItemsAreDuplicatedInAuditTrail()
        {
            _graphicalTakeOffHelper.SeparateWindows();
            _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
            _auditTrailPage.WaitForItemDescriptionToBeVisible();
            _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 2 }, new List<int> { 0 });
            _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 3 }, new List<int> { 1 });
            _graphicalTakeOffHelper.CombineWindows();
            _projectHelper.DeleteAllProjects();
        }

        [Then(@"the selected items are duplicated in audit trail with new WBS")]
        public void ThenTheSelectedItemsAreDuplicatedInAuditTrailWithNewWBS()
        {
      //_graphicalTakeOffHelper.SeparateWindows();
      //_graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      //_auditTrailPage.WaitForItemDescriptionToBeVisible();
      //_assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthAndCountBasedAssembly_updatedWBS, 0, necessaryToMultiDuplicate: true);
      //_assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _naElecItem_lengthBased_updatedWBS, 1, necessaryToMultiDuplicate: true);
      //_graphicalTakeOffHelper.CombineWindows();
      //_projectHelper.DeleteAllProjects();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthAndCountBasedAssembly_updatedWBS, 0, typicalGraphical: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _naElecItem_lengthBased_updatedWBS, 1, typicalGraphical: true);
    }

  }
}
