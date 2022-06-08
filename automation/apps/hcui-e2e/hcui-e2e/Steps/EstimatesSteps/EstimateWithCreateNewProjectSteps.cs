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

namespace hcui_e2e.Features.Estimate   //why this change frm Feature.estimate to steps.estimatesteps
{
  [Binding]
  public class EstimateWithCreateNewProjectSteps
  {
    //private ProjectHelper _projectHelper;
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
      //_projectHelper = projectHelper;
      _estimatesPage = estimatesPage;
      _estimateHelper = estimateHelper;
      _webDriverManager = webDriverManager;
      _estimateSetUp = new EstimateHelper(webDriverManager, scenarioContext);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    [When(@"Estimator click create estimate,enter valid data, Select Project as Create New Project and click on create button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectProjectAsCreateNewProjectAndClickOnCreateButton()
    {
     // _estimateHelper.CreateEstimate(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
      _estimateHelper.CreateEstimateFromProjectPageNewProject(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);

    }

    [Then(@"Estimate is created and takeoff options page is shown")]
    public void ThenEstimateIsCreatedAndTakeoffOptionsPageIsShown()
    {
      _waitHelper.WaitUntilUrlContains("takeoff-options", Times.MINUTE);
    }

    [Then(@"Estimate details are displayed in estimates overview page grid")]
    public void ThenEstimateDetailsAreDisplayedInEstimatesOverviewPageGrid()
    {
      _estimatesPage.ClickEstimatesLink();
      Equals(_estimatesPage.IsEstimateDisplayedInGrid(createEstimateName), true);
    }

    [When(@"Estimator click create estimate,enter valid data, Select Project as Create New Project  and click on cancel button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectProjectAsCreateNewProjectAndClickOnCancelButton()
    {
      _estimateHelper.CancelEstimateFromProjectPageNewProject(_estimateSetUp.ScenarioRegionIndustry, cancelCreateEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }
    [Then(@"Estimate is not created and remains in Projects page")]
    public void ThenEstimateIsNotCreatedAndRemainsInProjectsPage() //ye function kahan define krna hai
    {
      _waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
    }
  }
}
