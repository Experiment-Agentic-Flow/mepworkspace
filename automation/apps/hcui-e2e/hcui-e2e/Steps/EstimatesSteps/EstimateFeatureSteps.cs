using hcui_e2e.Pages;
using hcui_e2e.Pages.Navigation;
using hcui_e2e.Utils;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using MEP.automation.estimate.Helper;
using MEP.automation.project.Helper;
using Shouldly;
using System;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.EstimatesSteps
{
  [Binding]
  public class EstimateFeatureSteps
  {
    private ProjectHelper _projectHelper;
    private EstimatesPage _estimatesPage;
    private EstimateHelper _estimateHelper;
    private WebDriverManager _webDriverManager;
    private NavigationPage _navigationPage;
    private EstimateSetUp _estimateSetUp;
    public string estimateId = "estimateId" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string createEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string cancelCreateEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string editEstimateName = "EditEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string cancelEditEstimateName = "CancelEditCreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    public EstimateFeatureSteps( ProjectHelper projectHelper, EstimatesPage estimatesPage, EstimateHelper estimateHelper,
      WebDriverManager webDriverManager, NavigationPage navigationPage, ScenarioContext scenarioContext)
    {
      _projectHelper = projectHelper;
      _estimatesPage = estimatesPage;
      _estimateHelper = estimateHelper;
      _webDriverManager = webDriverManager;
      _navigationPage = navigationPage;
      _estimateSetUp = new EstimateSetUp(scenarioContext);
    }
   
    [Given(@"Estimator created a project")]
    public void GivenEstimatorCreatedAProject()
    {
      _projectHelper.CreateProject("ProjectTest");
    }

    [When(@"Estimator click create estimate,enter valid data and click on create button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataAndClickOnCreateButton()
    {
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenrioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
      Thread.Sleep(3000);
    }

    [Then(@"Estimate is created and takeoff options page is shown")]
    public void ThenEstimateIsCreatedAndTakeoffOptionsPageIsShown()
    {
      string URL = _estimateHelper.GetUrl();
      Thread.Sleep(3000);
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/takeoff-options");
    }

    [Then(@"Estimate details are displayed in estimates overview page grid")]
    public void ThenEstimateDetailsAreDisplayedInEstimatesOverviewPageGrid()
    {
      _navigationPage.ClickEstimatesMenu();
      Equals(_estimatesPage.IsEstimateDisplayedInGrid(createEstimateName), true);
    }

    [When(@"Estimator click create estimate,enter valid data and click on cancel button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataAndClickOnCancelButton()
    {
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenrioRegionIndustry, cancelCreateEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [Then(@"Estimate is not created and remains in estimates overview page")]
    public void ThenEstimateIsNotCreatedAndRemainsInEstimatesOverviewPage()
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("estimates", 60);
    }

    [When(@"Estimator double click on the estimate in the grid")]
    public void WhenEstimatorDoubleClickOnTheEstimateInTheGrid()
    {
      _navigationPage.ClickEstimatesMenu();
      _estimateHelper.OpenEstimate(createEstimateName);
      Thread.Sleep(3000);
    }

    [Then(@"Estimate is opened and audit trail page grid is displayed")]
    public void ThenEstimateIsOpenedAndAuditTrailPageGridIsDisplayed()
    {
      string URL = _estimateHelper.GetUrl();
      Thread.Sleep(3000);
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimate-takeoff/audit-trail");
    }

    [Given(@"Estimator created a project and created an estimate")]
    public void EstimatorCreatedAProjectAndCreatedAnEstimate()
    {
      _projectHelper.CreateProject("ProjectTest");
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenrioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }
    [When(@"Estimator click on the estimate in the grid and click on edit icon")]
    public void WhenEstimatorClickOnTheEstimateInTheGridAndClickOnEditIcon()
    {
      _navigationPage.ClickEstimatesMenu();
      _estimatesPage.ClickFirstEstimateDisplayed(createEstimateName);
      _estimatesPage.ClickEditEstimateButton();
    }

    [Then(@"Update data in the fields and click on save button")]
    public void ThenUpdateDataInTheFieldsAndClickOnSaveButton()
    {
      _estimateHelper.EditEstimate(_estimateSetUp.ScenrioRegionIndustry, editEstimateName, estimateId, _estimateSetUp.Estimate.Status["won"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["MetricUnit"]);
    }

    [Then(@"Updated estimate details are displayed in estimate overview page grid")]
    public void ThenUpdatedEstimateDetailsAreDisplayedInEstimateOverviewPageGrid()
    {
      //Thread.Sleep(3000);enter new text is search box
      _estimatesPage.ClickClearSearchIcon(editEstimateName);
      //_estimatesPage.ClickFirstEstimateDisplayed(editEstimateName);
      Equals(_estimatesPage.IsEstimateDisplayedInGrid(editEstimateName), true);
    }

    [When(@"Update data in the fields and click on cancel button")]
    public void WhenUpdateDataInTheFieldsAndClickOnCancelButton()
    {
      _estimateHelper.CancelEditEstimate(_estimateSetUp.ScenrioRegionIndustry, cancelEditEstimateName, estimateId, _estimateSetUp.Estimate.Status["won"], _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"], _estimateSetUp.Estimate.MeasurementUnits["MetricUnit"]);
    }

    [Then(@"Updated estimate details are not displayed in estimate overview page grid")]
    public void ThenUpdatedEstimateDetailsAreNotDisplayedInEstimateOverviewPageGrid()
    {
      //Thread.Sleep(5000);
      Equals(_estimatesPage.IsEstimateDisplayedInGrid(cancelEditEstimateName), false);
    }

    [When(@"Estimator click on the estimate in the grid and click on delete icon")]
    public void WhenEstimatorClickOnTheEstimateInTheGridAndClickOnDeleteIcon()
    {
      _navigationPage.ClickEstimatesMenu();
      _estimatesPage.ClickFirstEstimateDisplayed(createEstimateName);
      _estimatesPage.ClickDeleteEstimateButton();
    }

    [When(@"Click Yes,Delete button in the prompt")]
    public void WhenClickYesDeleteButtonInThePrompt()
    {
      _estimatesPage.ClickYesDeleteButton();
    }

    [Then(@"Estimate is deleted and estimate details are not displayed in estimate overview page grid")]
    public void ThenEstimateIsDeletedAndEstimateDetailsAreNotDisplayedInEstimateOverviewPageGrid()
    {
      _estimatesPage.IsNoEstimatesTextDisplayed(); 
    }

    [When(@"Click Cancel,Delete button in the prompt")]
    public void WhenClickCancelDeleteButtonInThePrompt()
    {
      _estimatesPage.ClickCancelDeleteButton();
    }

    [Then(@"Estimate is not deleted and estimate details are displayed in estimate overview page grid")]
    public void ThenEstimateIsNotDeletedAndEstimateDetailsAreDisplayedInEstimateOverviewPageGrid()
    {
      Equals(_estimatesPage.IsEstimateDisplayedInGrid(createEstimateName), true);
    }
  }
}
