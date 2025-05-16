using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Pages.Estimates;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.EstimatesSteps
{
  [Binding]
  public class AllEstimatesSteps
  {
    private EstimateHelper _estimateHelper;
    private EstimatesPage _estimatesPage;
    private ProjectHelper _projectHelper;
    private CreateEstimateDataModel _createEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[0];

    public AllEstimatesSteps(EstimateHelper estimateHelper, EstimatesPage estimatesPage, ProjectHelper projectHelper)
    {
      _estimateHelper = estimateHelper;
      _estimatesPage = estimatesPage;
      _projectHelper = projectHelper;
    }

    [Given(@"the estimator navigates to projects page")]
    public void GivenTheEstimatorNavigatesToProjectsPage()
    {
      _projectHelper.NavigateToProjects();
    }

    [When(@"the estimator navigates to all estimates page")]
    [Given(@"the estimator navigates to all estimates page")]
    public void WhenTheEstimatorNavigatesToAllEstimatesPage()
    {
      _estimateHelper.NavigateToAllEstimates();
    }

    [Then(@"all estimates details are displayed in all estimates overview page grid")]
    public void ThenAllEstimatesDetailsAreDisplayedInAllEstimatesOverviewPageGrid()
    {
      _estimateHelper.VerifyRowInAllEstimatesGrid(_createEstimateData, 0);
      _estimateHelper.VerifyRowInAllEstimatesGrid(_createEstimateData, 1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"no estimates are displayed in all estimates grid")]
    public void ThenNoEstimatesAreDisplayedInAllEstimatesGrid()
    {
      _estimateHelper.NavigateToAllEstimates();
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(_createEstimateData.EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"));
      Assert.False(value);
    }

    [Then(@"estimate details with the project are displayed in all estimates page")]
    public void ThenEstimateDetailsWithTheProjectAreDisplayedInAllEstimatesPage()
    {
      _estimateHelper.VerifyCreateEstimateRowInAllEstimatesPage(_createEstimateData, 0);
      _projectHelper.DeleteAllProjects();
    }
  }
}
