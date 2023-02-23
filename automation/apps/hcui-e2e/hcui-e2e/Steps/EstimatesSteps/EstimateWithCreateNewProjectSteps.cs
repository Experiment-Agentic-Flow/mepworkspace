using hcui_e2e.Helpers.Estimates;
using System;
using TechTalk.SpecFlow;

namespace hcui_e2e.Features.Estimate
{
  [Binding]
  public class EstimateWithCreateNewProjectSteps
  {
    private EstimateHelper _estimateHelper;
    private EstimateHelper _estimateSetUp;

    public string cancelCreateEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string createEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");    
    public string estimateId = "estimateId" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    public EstimateWithCreateNewProjectSteps(EstimateHelper estimateHelper)
    {
      _estimateHelper = estimateHelper;
      _estimateSetUp = estimateHelper;
    }

    [When(@"the estimator creates an estimate by selecting a new project")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectProjectAsCreateNewProjectAndClickOnCreateButton()
    {
      _estimateHelper.CreateEstimateFromProjectPageNewProject(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId,
        _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"],
        _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }
       
    [When(@"the estimator click create estimate,enter valid data, Select Project as Create New Project  and click on cancel button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectProjectAsCreateNewProjectAndClickOnCancelButton()
    {
      _estimateHelper.CancelEstimateFromProjectPageNewProject(_estimateSetUp.ScenarioRegionIndustry, cancelCreateEstimateName, estimateId,
        _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"],
        _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }  
  }
}
