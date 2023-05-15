using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Pages.Estimates;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using System;
using TechTalk.SpecFlow;
using Xunit.Sdk;

namespace hcui_e2e.Features.Estimate
{
  [Binding]
   public class EstimateSelectingAnExistingProjectSteps
   {
    private EstimateHelper _estimateHelper;    
    private EstimateHelper _estimateSetUp;
    private EstimatesPage _estimatesPage;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private WaitHelper _waitHelper;

    public string cancelCreateEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    // needs to be static so it can be used in EstimateFeatureSteps
    public static string createEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");    
    public string estimateId = "estimateId" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string projectName = "ProjectName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    public EstimateSelectingAnExistingProjectSteps(EstimateHelper estimateHelper, EstimatesPage estimatesPage, ProjectHelper projectHelper,
      ProjectsPage projectsPage, WaitHelper waitHelper)
    {
      _estimateHelper = estimateHelper;
      _estimatesPage = estimatesPage;      
      _estimateSetUp = estimateHelper;      
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;      
      _waitHelper = waitHelper;
    }

    [Given(@"the estimator has created a project")]
    public void GivenTheUserHasCreatedAProject()
    {
      _projectHelper.CreateProject(projectName);
      _estimatesPage.IsEstimatesPageVisible();
      _waitHelper.PowerNap("large");
      _projectsPage.ClickProjectsLink();
    }

    [When(@"the estimator click create estimate,enter valid data, select existing project  and click on create button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectExistingProjectAndClickOnCreateButton()
    {
      _estimateHelper.CreateEstimateFromProjectPageSelectExistingProject(projectName, _estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId,
        _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"],
        _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [When(@"the estimator click create estimate,enter valid data, select existing project  and click on cancel button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectExistingProjectAndClickOnCancelButton()
    {
      _estimateHelper.CancelEstimateFromProjectPageSelectExistingProject(projectName, _estimateSetUp.ScenarioRegionIndustry, cancelCreateEstimateName, estimateId,
        _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"],
        _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [Then(@"Estimate is not created and remains in Projects page")]
    public void ThenEstimateIsNotCreatedAndRemainsInProjectsPage() 
    {
      // TODO - need an Assert statement
      _waitHelper.WaitUntilUrlContains("projects");
      _projectHelper.DeleteAllProjects();
    }
  }
}
