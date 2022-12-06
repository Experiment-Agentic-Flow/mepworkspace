using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Pages.Estimates;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Shouldly;
using System;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Features.Estimate
{
  [Binding]
    public class EstimateSelectingAnExistingProjectSteps
    {
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private EstimatesPage _estimatesPage;
    private EstimateHelper _estimateHelper;
    private WebDriverManager _webDriverManager;
    private EstimateHelper _estimateSetUp;
    private WaitHelper _waitHelper;
    public string estimateId = "estimateId" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string createEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string cancelCreateEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string projectName = "ProjectName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    public EstimateSelectingAnExistingProjectSteps(ProjectHelper projectHelper, ProjectsPage projectsPage,  EstimatesPage estimatesPage, EstimateHelper estimateHelper,
      WebDriverManager webDriverManager, ScenarioContext scenarioContext)
    {
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
      _estimatesPage = estimatesPage;
      _estimateHelper = estimateHelper;
      _webDriverManager = webDriverManager;
      _estimateSetUp = new EstimateHelper(webDriverManager, scenarioContext);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    [Given(@"the estimator has created a project")]
    public void GivenTheUserHasCreatedAProject()
    {
      _projectHelper.CreateProject(projectName);
      _estimatesPage.IsEstimatesPageVisible();
      _projectsPage.ClickProjectsLink();
    }

    [When(@"the estimator click create estimate,enter valid data, select existing project  and click on create button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectExistingProjectAndClickOnCreateButton()
    {
      _estimateHelper.CreateEstimateFromProjectPageSelectExistingProject(projectName, _estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [When(@"the estimator click create estimate,enter valid data, select existing project  and click on cancel button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectExistingProjectAndClickOnCancelButton()
    {
      _estimateHelper.CancelEstimateFromProjectPageSelectExistingProject(projectName, _estimateSetUp.ScenarioRegionIndustry, cancelCreateEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [Then(@"Estimate is not created and remains in Projects page")]
    public void ThenEstimateIsNotCreatedAndRemainsInProjectsPage() 
    {
      _waitHelper.WaitUntilUrlContains("projects");
    }
  }
}
