using hcui_e2e.Pages.Estimates;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using MEP.automation.core.Values;
using MEP.automation.estimate.Helper.Estimates;
using MEP.automation.project.Helper;
using Shouldly;
using System;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Features.Estimate   
{
  [Binding]
  public class EstimateWithCreateNewProjectSteps
  {
    private EstimatesPage _estimatesPage;
    private EstimateHelper _estimateHelper;
    private WebDriverManager _webDriverManager;
    private EstimateHelper _estimateSetUp;
    private WaitHelper _waitHelper;
    public string estimateId = "estimateId" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string createEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string cancelCreateEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
  
    public EstimateWithCreateNewProjectSteps(ProjectHelper projectHelper, EstimatesPage estimatesPage, EstimateHelper estimateHelper,
      WebDriverManager webDriverManager, ScenarioContext scenarioContext)
    {
      _estimatesPage = estimatesPage;
      _estimateHelper = estimateHelper;
      _webDriverManager = webDriverManager;
      _estimateSetUp = new EstimateHelper(webDriverManager, scenarioContext);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    [When(@"Estimator click create estimate,enter valid data, Select Project as Create New Project and click on create button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectProjectAsCreateNewProjectAndClickOnCreateButton()
    {
      _estimateHelper.CreateEstimateFromProjectPageNewProject(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);

    }
       
    [When(@"Estimator click create estimate,enter valid data, Select Project as Create New Project  and click on cancel button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectProjectAsCreateNewProjectAndClickOnCancelButton()
    {
      _estimateHelper.CancelEstimateFromProjectPageNewProject(_estimateSetUp.ScenarioRegionIndustry, cancelCreateEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }
  
  }
}
