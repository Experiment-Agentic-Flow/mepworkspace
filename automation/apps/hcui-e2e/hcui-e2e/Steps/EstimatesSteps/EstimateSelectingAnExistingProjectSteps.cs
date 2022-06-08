using hcui_e2e.Pages.Estimates;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using MEP.automation.core.Values;
using MEP.automation.estimate.Helper.Estimates;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Shouldly;
using System;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Features.Estimate   //why this change frm Feature.estimate to steps.estimatesteps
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

    [Given(@"the user has created a project")]
    public void TheUserHasCreatedAnEstimateInAProject()
    {
      _projectHelper.CreateProject("ProjectTest");
      _projectsPage.ClickProjectsLink();
    }

    [When(@"Estimator click create estimate,enter valid data, select existing project  and click on create button")]
        public void WhenEstimatorClickCreateEstimateEnterValidDataSelectExistingProjectAndClickOnCreateButton()
        {
      _estimateHelper.CreateEstimateFromProjectPageSelectExistingProject(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);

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

    [When(@"Estimator click create estimate,enter valid data, select existing project  and click on cancel button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectExistingProjectAndClickOnCancelButton()
    {
      _estimateHelper.CancelEstimateFromProjectPageSelectExistingProject(_estimateSetUp.ScenarioRegionIndustry, cancelCreateEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [Then(@"Estimate is not created and remains in Projects page")]
    public void ThenEstimateIsNotCreatedAndRemainsInProjectsPage() //ye function kahan define krna hai
    {
      _waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
    }
  }
}
