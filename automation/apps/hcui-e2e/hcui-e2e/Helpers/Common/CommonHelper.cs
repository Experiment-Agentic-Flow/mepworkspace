using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.TakeoffOptions;
using MEP.automation.project.Helper;
using System;

namespace hcui_e2e.Helpers.Common
{
  public class CommonHelper
  {
    private ProjectHelper _projectHelper;
    private EstimatesPage _estimatesPage;
    private EstimateHelper _estimateSetUp;
    private EstimateHelper _estimateHelper;
    private TakeoffOptionsPage _takeoffOptionsPage;

    public string createEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string estimateId = "estimateId" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    public CommonHelper(EstimateHelper estimateHelper, EstimatesPage estimatesPage, ProjectHelper projectHelper, TakeoffOptionsPage takeoffOptionsPage)
    {
      _estimateHelper = estimateHelper;
      _estimateSetUp = estimateHelper;
      _estimatesPage = estimatesPage;
      _projectHelper = projectHelper;
      _takeoffOptionsPage = takeoffOptionsPage;
    }

    public void CommonStepsTillTakeOffWithoutDrawings()
    {
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"],
      _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
      _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    public void CommonStepsTillTakeOffWithDrawings()
    {
      _projectHelper.NavigateToProjects();
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"],
      _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
      _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
      _takeoffOptionsPage.ClickContinueWithDrawingButton();
    }
  }
}
