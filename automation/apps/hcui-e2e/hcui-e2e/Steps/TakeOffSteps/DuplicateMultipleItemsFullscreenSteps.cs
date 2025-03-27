using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  internal class DuplicateMultipleItemsFullscreenSteps
  {
    private AuditTrailPage _auditTrailPage;
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private CommonHelper _commonHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private ProjectHelper _projectHelper;
    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData naElecItem_lengthBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _naElecItem_lengthBased_updatedWBS = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[16];
    private EstimateLineItemData _lengthAndCountBasedAssembly_updatedWBS = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[76];
    private string _scenarioRegionIndustry;

    public DuplicateMultipleItemsFullscreenSteps(AuditTrailPage auditTrailPage, AssertHelper assertHelper, AuditTrailHelper auditTrailHelper, CommonHelper commonHelper, GraphicalTakeOffHelper graphicalTakeOffHelper, ProjectHelper projectHelper)
    {
      _auditTrailPage = auditTrailPage;
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _commonHelper = commonHelper;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _projectHelper = projectHelper;
    }
    [Given(@"the estimator takeoff a Length only Assembly item in Fullscreen Takeoff with WBS data")]
    public void GivenTheEstimatorTakeoffALengthOnlyAssemblyItemInFullscreenTakeoffWithWBSData()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemInFullscreen(false);
    }

    [Given(@"the estimator takeoff a Count only Assembly item in Fullscreen Takeoff with WBS")]
    public void GivenTheEstimatorTakeoffACountOnlyAssemblyItemInFullscreenTakeoffWithWBS()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInFullscreen(false);
    }

    [Given(@"the estimator takeoff a Length and Count Assembly item in Fullscreen Takeoff with WBS")]
    public void GivenTheEstimatorTakeoffALengthAndCountAssemblyItemInFullscreenTakeoffWithWBS()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountAssemblyInFullscreen(false);
    }

    [When(@"the estimator selects all items to multi duplicate with new WBS")]
    public void WhenTheEstimatorSelectsAllItemsToMultiDuplicateWithNewWBS()
    {
      _auditTrailHelper.MultiDuplicateSelectedItemsInAuditWithNewWBS(2, "newWbs");
    }

    [Then(@"the selected items are duplicated in audit trail in fullscreen")]
    public void ThenTheSelectedItemsAreDuplicatedInAuditTrailInFullscreen()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 2 }, new List<int> { 0 });
      _assertHelper.AssertDuplicatedRowsMatchOriginals(new List<int> { 3 }, new List<int> { 1 });
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the selected items are duplicated in audit trail with the new WBS")]
    public void ThenTheSelectedItemsAreDuplicatedInAuditTrailWithTheNewWBS()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthAndCountBasedAssembly_updatedWBS, 0, necessaryToMultiDuplicate: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _naElecItem_lengthBased_updatedWBS, 1, necessaryToMultiDuplicate: true);
      _projectHelper.DeleteAllProjects();
    }
  }
}
