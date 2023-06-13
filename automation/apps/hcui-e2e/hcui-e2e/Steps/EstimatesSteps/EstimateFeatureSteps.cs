using hcui_e2e.Features.Estimate;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Pages.Estimates;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.EstimatesSteps
{
  [Binding]
  public class EstimateFeatureSteps
  {
    private EstimateHelper _estimateHelper;
    private EstimateHelper _estimateSetUp;
    private EstimatesPage _estimatesPage;
    private ProjectHelper _projectHelper;
    private WaitHelper _waitHelper;

    public string cancelCreateEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string cancelEditEstimateName = "CancelEditCreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    // changed this to be the same as EstimateSelectingAnExistingProjectSteps since it can be off by a few milliseconds from creation to validation
    public string createEstimateName = EstimateSelectingAnExistingProjectSteps.createEstimateName;

    public string editEstimateName = "EditEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string estimateId = "estimateId" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    public EstimateFeatureSteps(EstimateHelper estimateHelper, EstimatesPage estimatesPage, ProjectHelper projectHelper, WaitHelper waitHelper)
    {
      _estimateHelper = estimateHelper;
      _estimateSetUp = estimateHelper;
      _estimatesPage = estimatesPage;
      _projectHelper = projectHelper;
      _waitHelper = waitHelper;
    }

    [Given(@"the estimator created a project")]
    public void GivenTheEstimatorCreatedAProject()
    {
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
    }

    [When(@"the estimator click create estimate,enter valid data and click on create button")]
    public void WhenTheEstimatorClickCreateEstimateEnterValidDataAndClickOnCreateButton()
    {
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"],
        _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
        _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [Then(@"Estimate is created and takeoff options page is shown")]
    public void ThenEstimateIsCreatedAndTakeoffOptionsPageIsShown()
    {
      // TODO - need an Assert statement
      _waitHelper.WaitUntilUrlContains("takeoff-options");
    }

    [Then(@"Estimate details are displayed in estimates overview page grid")]
    public void ThenEstimateDetailsAreDisplayedInEstimatesOverviewPageGrid()
    {
      _estimateHelper.NavigateToEstimates();
      _waitHelper.PowerNap("large");
      _estimatesPage.IsEstimatesPageVisible();
      _estimatesPage.IsCreateEstimateButtonDisplayed();
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(createEstimateName);
      //_waitHelper.PowerNap("large");
      _estimatesPage.IsCreateEstimateButtonIsVisible();
      _estimatesPage.IsDeleteEstimateButtonIsVisible();
      _estimatesPage.IsEditEstimateButtonIsVisible();
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator click create estimate,enter valid data and click on cancel button")]
    public void WhenTheEstimatorClickCreateEstimateEnterValidDataAndClickOnCancelButton()
    {
      _estimateHelper.CancelCreateEstimate(_estimateSetUp.ScenarioRegionIndustry, cancelCreateEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"],
        _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
        _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [Then(@"Estimate is not created and remains in estimates overview page")]
    public void ThenEstimateIsNotCreatedAndRemainsInEstimatesOverviewPage()
    {
      // TODO - need an Assert statement
      _waitHelper.WaitUntilUrlContains("estimates");
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator double click on the estimate in the grid")]
    public void WhenTheEstimatorDoubleClickOnTheEstimateInTheGrid()
    {
      _estimateHelper.NavigateToEstimates();
      _estimateHelper.OpenEstimate(createEstimateName);
    }

    [Then(@"Estimate is opened and audit trail page grid is displayed")]
    public void ThenEstimateIsOpenedAndAuditTrailPageGridIsDisplayed()
    {
      // TODO - need an Assert statement
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/audit-trail");
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator has created an estimate in a project")]
    public void GivenTheEstimatorHasCreatedAnEstimateInAProject()
    {
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"],
        _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
        _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [When(@"the estimator click on the estimate in the grid and click on edit icon")]
    public void WhenTheEstimatorClickOnTheEstimateInTheGridAndClickOnEditIcon()
    {
      _estimateHelper.NavigateToEstimates();
      _estimatesPage.ClickFirstEstimateDisplayed(createEstimateName);
      _estimatesPage.ClickEditEstimateButton();
    }

    [Then(@"Update data in the fields and click on save button")]
    public void ThenUpdateDataInTheFieldsAndClickOnSaveButton()
    {
      _estimateHelper.EditEstimate(_estimateSetUp.ScenarioRegionIndustry, editEstimateName, estimateId, _estimateSetUp.Estimate.Status["won"],
        _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
        _estimateSetUp.Estimate.MeasurementUnits["MetricUnit"]);
    }

    [Then(@"Updated estimate details are displayed in estimate overview page grid")]
    public void ThenUpdatedEstimateDetailsAreDisplayedInEstimateOverviewPageGrid()
    {
      _estimatesPage.IsEstimatesPageVisible();
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(editEstimateName);
      //_waitHelper.PowerNap("large");
      _estimatesPage.IsCreateEstimateButtonIsVisible();
      _estimatesPage.IsDeleteEstimateButtonIsVisible();
      _estimatesPage.IsEditEstimateButtonIsVisible();
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"Update data in the fields and click on cancel button")]
    public void WhenUpdateDataInTheFieldsAndClickOnCancelButton()
    {
      _estimateHelper.CancelEditEstimate(_estimateSetUp.ScenarioRegionIndustry, cancelEditEstimateName, estimateId, _estimateSetUp.Estimate.Status["won"],
        _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
        _estimateSetUp.Estimate.MeasurementUnits["MetricUnit"]);
    }

    [Then(@"Updated estimate details are not displayed in estimate overview page grid")]
    public void ThenUpdatedEstimateDetailsAreNotDisplayedInEstimateOverviewPageGrid()
    {
      _estimatesPage.IsEstimatesPageVisible();
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(createEstimateName);
      _estimatesPage.IsCreateEstimateButtonIsVisible();
      _estimatesPage.IsDeleteEstimateButtonIsVisible();
      _estimatesPage.IsEditEstimateButtonIsVisible();
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator click on the estimate in the grid and click on delete icon")]
    public void WhenTheEstimatorClickOnTheEstimateInTheGridAndClickOnDeleteIcon()
    {
      _estimateHelper.NavigateToEstimates();
      _estimatesPage.ClickFirstEstimateDisplayed(createEstimateName);
      _estimatesPage.ClickDeleteEstimateButton();
    }

    [When(@"Click Yes,Delete button in the prompt")]
    public void WhenClickYesDeleteButtonInThePrompt()
    {
      _estimatesPage.ClickYesDeleteButton();
      _estimatesPage.IsNoEstimatesTextDisplayed();
    }

    [Then(@"Estimate is deleted and estimate details are not displayed in estimate overview page grid")]
    public void ThenEstimateIsDeletedAndEstimateDetailsAreNotDisplayedInEstimateOverviewPageGrid()
    {
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(createEstimateName);
      Assert.False(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"Click Cancel,Delete button in the prompt")]
    public void WhenClickCancelDeleteButtonInThePrompt()
    {
      _estimatesPage.ClickCancelDeleteButton();
    }

    [Then(@"Estimate is not deleted and estimate details are displayed in estimate overview page grid")]
    public void ThenEstimateIsNotDeletedAndEstimateDetailsAreDisplayedInEstimateOverviewPageGrid()
    {
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(createEstimateName);
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }
  }
}
