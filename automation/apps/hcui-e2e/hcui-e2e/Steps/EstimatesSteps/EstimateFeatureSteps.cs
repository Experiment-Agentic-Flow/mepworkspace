using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Model;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Microsoft.AspNetCore.Mvc.Razor;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.EstimatesSteps
{
  [Binding]
  public class EstimateFeatureSteps
  {
    private EstimateHelper _estimateHelper;
    private EstimatesPage _estimatesPage;
    private ProjectHelper _projectHelper;
    private WaitHelper _waitHelper;
    private AuditTrailPage _auditTrailPage;
    private CreateEstimateDataModel _createEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[0];
    private CreateEstimateDataModel _editEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[1];
    private CommonHelper _commonHelper;
    private NavigationMenuPage _navigationMenuPage;
    private LaborPage _laborPage;
    private DirectLaborHelper _directLaborHelper;
    private BreakdownFactoringHelper _breakdownFactoringHelper;
    private IndirectLaborHelper _indirectLaborHelper;
    private CreateEstimateDataModel _templateEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[3];
    private CreateEstimateDataModel _createEstimateBasedOnTemplateData1 = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[4];
    private CreateEstimateDataModel _createEstimateBasedOnTemplateData2 = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[5];
    private List<CreateEstimateDataModel> _estimateDataList = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"));
    private CreateEstimateDataModel _createEstimateBasedOnDirectLaborTemplate = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[4];
    private List<CloseoutLineItemData> closeoutDirectLaborDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/DirectLabor.json"));
    private List<CloseoutLineItemData> closeoutBreakdownFactoringDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/BreakdownFactoring.json"));
    private List<CloseoutLineItemData> closeoutIndirectLaborDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/IndirectLabor.json"));

    public EstimateFeatureSteps(EstimateHelper estimateHelper, EstimatesPage estimatesPage, ProjectHelper projectHelper, WaitHelper waitHelper, AuditTrailPage auditTrailPage, CommonHelper commonHelper, NavigationMenuPage navigationMenuPage, LaborPage laborPage, DirectLaborHelper directLaborHelper, BreakdownFactoringHelper breakdownFactoringHelper, IndirectLaborHelper indirectLaborHelper)
    {
      _estimateHelper = estimateHelper;
      _estimatesPage = estimatesPage;
      _projectHelper = projectHelper;
      _waitHelper = waitHelper;
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _navigationMenuPage = navigationMenuPage;
      _laborPage = laborPage;
      _directLaborHelper = directLaborHelper;
      _breakdownFactoringHelper = breakdownFactoringHelper;
      _indirectLaborHelper = indirectLaborHelper;
    }

    [Given(@"the estimator created a project")]
    public void GivenTheEstimatorCreatedAProject()
    {
      _projectHelper.CreateProject("ProjectTest", null, true);
      _estimatesPage.IsEstimatesPageVisible();
    }

    [When(@"the estimator click create estimate,enter valid data and click on create button")]
    public void WhenTheEstimatorClickCreateEstimateEnterValidDataAndClickOnCreateButton()
    {
      _estimateHelper.CreateEstimate();
    }

    [Then(@"Estimate is created and takeoff options page is shown")]
    public void ThenEstimateIsCreatedAndTakeoffOptionsPageIsShown()
    {
      string URL = _estimateHelper.GetUrl();
      Assert.Equal(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/takeoff-options", URL);
    }

    [Then(@"Estimate details are displayed in estimates overview page grid")]
    public void ThenEstimateDetailsAreDisplayedInEstimatesOverviewPageGrid()
    {
      _estimateHelper.NavigateToEstimates();
      _waitHelper.PowerNap("large");
      _estimatesPage.IsEstimatesPageVisible();
      _estimatesPage.IsCreateEstimateButtonDisplayed();
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(_createEstimateData.Status);
      _estimatesPage.IsCreateEstimateButtonVisible();
      _estimatesPage.IsDeleteEstimateButtonVisible();
      _estimatesPage.IsEditEstimateButtonVisible();
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator click create estimate,enter valid data and click on cancel button")]
    public void WhenTheEstimatorClickCreateEstimateEnterValidDataAndClickOnCancelButton()
    {
      _estimateHelper.CancelCreateEstimate();
    }

    [Then(@"Estimate is not created and remains in estimates overview page")]
    public void ThenEstimateIsNotCreatedAndRemainsInEstimatesOverviewPage()
    {
      _waitHelper.WaitUntilUrlContains("estimates");
      Assert.True(_estimatesPage.IsCreateEstimateButtonDisplayed());
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator double click on the estimate in the grid")]
    public void WhenTheEstimatorDoubleClickOnTheEstimateInTheGrid()
    {
      _estimateHelper.NavigateToEstimates();
      _estimateHelper.OpenEstimate();
    }

    [Then(@"Estimate is opened and audit trail page grid is displayed")]
    public void ThenEstimateIsOpenedAndAuditTrailPageGridIsDisplayed()
    {
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      Assert.True(_auditTrailPage.IsAuditTrailLinkDisplayed());
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator has created an estimate in a project")]
    public void GivenTheEstimatorHasCreatedAnEstimateInAProject()
    {
      _projectHelper.CreateProject("Project Name", null, true);
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate();
    }

    [When(@"the estimator click on the estimate in the grid and click on edit icon")]
    public void WhenTheEstimatorClickOnTheEstimateInTheGridAndClickOnEditIcon()
    {
      _estimateHelper.NavigateToEstimates();
      _estimatesPage.ClickFirstEstimateDisplayed();
      _estimatesPage.ClickEditEstimateButton();
    }

    [Then(@"Update data in the fields and click on save button")]
    public void ThenUpdateDataInTheFieldsAndClickOnSaveButton()
    {
      _estimateHelper.EditEstimate();
    }

    [Then(@"Updated estimate details are displayed in estimate overview page grid")]
    public void ThenUpdatedEstimateDetailsAreDisplayedInEstimateOverviewPageGrid()
    {
      _estimatesPage.IsEstimatesPageVisible();
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(_editEstimateData.Status);
      _estimatesPage.IsCreateEstimateButtonVisible();
      _estimatesPage.IsDeleteEstimateButtonVisible();
      _estimatesPage.IsEditEstimateButtonVisible();
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"Update data in the fields and click on cancel button")]
    public void WhenUpdateDataInTheFieldsAndClickOnCancelButton()
    {
      _estimateHelper.CancelEditEstimate();
    }

    [Then(@"Updated estimate details are not displayed in estimate overview page grid")]
    public void ThenUpdatedEstimateDetailsAreNotDisplayedInEstimateOverviewPageGrid()
    {
      _estimatesPage.IsEstimatesPageVisible();
      _estimatesPage.IsCreateEstimateButtonVisible();
      _estimatesPage.IsDeleteEstimateButtonVisible();
      _estimatesPage.IsEditEstimateButtonVisible();
      Assert.Equal(_estimateDataList[0].EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"), _estimatesPage.EstimateNameDisplayedValue());
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator click on the estimate in the grid and click on delete icon")]
    public void WhenTheEstimatorClickOnTheEstimateInTheGridAndClickOnDeleteIcon()
    {
      _estimateHelper.NavigateToEstimates();
      _estimatesPage.ClickFirstEstimateDisplayed();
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
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(_createEstimateData.Status);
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
      bool value = _estimatesPage.IsEstimateDisplayedInGrid(_createEstimateData.Status);
      Assert.True(value);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator has created a project and estimate without drawings")]
    public void GivenTheEstimatorHasCreatedAProjectAndEstimateWithoutDrawings()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
    }

    [Given(@"the estimator has created a project and NECA Normal estimate without drawings")]
    public void GivenTheEstimatorHasCreatedAProjectAndNECANormalEstimateWithoutDrawings()
    {
      _commonHelper.CommonStepsTillNECANormalTakeOffWithoutDrawings();
    }

    [Given(@"the estimator has created a project and NECA Difficult estimate without drawings")]
    public void GivenTheEstimatorHasCreatedAProjectAndNECADifficultEstimateWithoutDrawings()
    {
      _commonHelper.CommonStepsTillNECADifficultTakeOffWithoutDrawings();
    }

    [Given(@"the estimator has created a project and NECA Very Difficult estimate without drawings")]
    public void GivenTheEstimatorHasCreatedAProjectAndNECAVeryDifficultEstimateWithoutDrawings()
    {
      _commonHelper.CommonStepsTillNECAVeryDifficultTakeOffWithoutDrawings();
    }

    [Given(@"the estimator created a project and template estimate")]
    public void GivenTheEstimatorCreatedAProjectAndTemplateEstimate()
    {
      _commonHelper.CommonStepsToCreateProject();
      _estimateHelper.CreateTemplateEstimate();
    }

    [Given(@"the estimator creates a template estimate by selecting Create New Project")]
    public void GivenTheEstimatorCreatesATemplateEstimateBySelectingCreateNewProject()
    {
      _estimateHelper.CreateTemplateEstimateFromProjectsPage();
    }

    [Given(@"the estimator navigates to estimates page")]
    public void GivenTheEstimatorNavigatesToEstimatesPage()
    {
      _estimateHelper.NavigateToEstimates();
    }

    [When(@"the estimator creates an estimate based on existing estimate with same estimate details")]
    public void WhenTheEstimatorCreatesAnEstimateBasedOnExistingEstimateWithSameEstimateDetails()
    {
      _estimateHelper.CreateEstimateBasedOnExistingEstimate(_createEstimateBasedOnTemplateData1, _templateEstimateData);
    }

    [When(@"the estimator creates an estimate based on existing estimate with different estimate details")]
    public void WhenTheEstimatorCreatesAnEstimateBasedOnExistingEstimateWithDifferentEstimateDetails()
    {
      _estimateHelper.CreateEstimateBasedOnExistingEstimate(_createEstimateBasedOnTemplateData2, _templateEstimateData);
    }

    [Then(@"the estimate is created with the same estimate details as existing")]
    public void ThenTheEstimateIsCreatedWithTheSameEstimateDetailsAsExisting()
    {
      _estimateHelper.VerifyRowInEstimateGrid(_createEstimateBasedOnTemplateData1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the estimate is created with different estimate details from existing")]
    public void ThenTheEstimateIsCreatedWithDifferentEstimateDetailsFromExisting()
    {
      _estimateHelper.VerifyRowInEstimateGrid(_createEstimateBasedOnTemplateData2);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator clicks estimate edit icon to update all fields with Create New Project and saves changes")]
    public void WhenTheEstimatorClicksEstimateEditIconToUpdateAllFieldsWithCreateNewProjectAndSavesChanges()
    {
      _estimateHelper.NavigateToEstimates();
      _estimatesPage.ClickFirstEstimateDisplayed();
      _estimatesPage.ClickEditEstimateButton();
      _estimateHelper.EditEstimateWithCreateNewProject();
    }

    [When(@"the estimator clicks estimate edit icon to update all fields with Create New Project and cancels changes")]
    public void WhenTheEstimatorClicksEstimateEditIconToUpdateAllFieldsWithCreateNewProjectAndCancelsChanges()
    {
      _estimateHelper.NavigateToEstimates();
      _estimatesPage.ClickFirstEstimateDisplayed();
      _estimatesPage.ClickEditEstimateButton();
      _estimateHelper.CancelEditEstimateWithCreateNewProject();
    }

    [When(@"the estimator creates an estimate based on existing estimate")]
    public void WhenTheEstimatorCreatesAnEstimateBasedOnExistingEstimate()
    {
      _estimateHelper.CreateEstimateBasedOnExistingEstimate(_createEstimateBasedOnTemplateData1, _templateEstimateData);
    }

    [Then(@"the estimate is created with the same direct labor details")]
    public void ThenTheEstimateIsCreatedWithTheSameDirectLaborDetails()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickDirectLabor();
      _directLaborHelper.VerifyDirectLaborDetails(closeoutDirectLaborDataList[3]);
    }

    [Then(@"the estimate is created with the same global factor details")]
    public void ThenTheEstimateIsCreatedWithTheSameGlobalFactorDetails()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickBreakdownFactoring();
      _breakdownFactoringHelper.VerifyGlobalFactorValue(closeoutBreakdownFactoringDataList[4]);
    }

    [Then(@"the estimate is created with the same indirect labor details")]
    public void ThenTheEstimateIsCreatedWithTheSameIndirectLaborDetails()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickIndirectLabor();
      _indirectLaborHelper.VerifyIndirectLaborValues(closeoutIndirectLaborDataList[2]);
    }

  }
}
