using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.CloseoutSteps
{
  [Binding]
  public class DirectLaborSteps
  {
    private CommonHelper _commonHelper;
    private NavigationMenuPage _navigationMenuPage;
    private LaborPage _laborPage;
    private DirectLaborHelper _directLaborHelper;
    private DirectLaborPage _directLaborPage;
    private NavigationHelper _navigationHelper;
    private FinalPricingPage _finalPricingPage;
    private ProjectHelper _projectHelper;
    private EstimateHelper _estimateHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/DirectLabor.json"));
    public DirectLaborSteps(CommonHelper commonHelper, NavigationMenuPage navigationMenuPage, LaborPage laborPage, DirectLaborHelper directLaborHelper, DirectLaborPage directLaborPage, NavigationHelper navigationHelper, ProjectHelper projectHelper, EstimateHelper estimateHelper,FinalPricingPage finalPricingPage)
    {
      _commonHelper = commonHelper;
      _navigationMenuPage = navigationMenuPage;
      _laborPage = laborPage;
      _directLaborHelper = directLaborHelper;
      _directLaborPage = directLaborPage;
      _navigationHelper = navigationHelper;
      _projectHelper = projectHelper;
      _estimateHelper = estimateHelper;
      _finalPricingPage = finalPricingPage;
    }

    [When(@"the estimator adds calculated crew rate for direct labor")]
    public void WhenTheEstimatorAddsCalculatedCrewRateForDirectLabor()
    {
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickDirectLabor();
      _directLaborHelper.StepsToSelectCalculatedCrewRateFromDropdown();
      _directLaborPage.ClickAddDirectLabor();
      _directLaborHelper.AddCalculatedCrewRate(closeoutDataList[4]);
    }

    [When(@"the estimator adds average crew rate for direct labor")]
    public void WhenTheEstimatorAddsAverageCrewRateForDirectLabor()
    {
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickDirectLabor();
      _directLaborHelper.AddAverageCrewRate(closeoutDataList[0]);
    }

    [Then(@"all totals should be calculated correctly based on added values")]
    public void ThenAllTotalsShouldBeCalculatedCorrectlyBasedOnAddedValues()
    {
      _directLaborHelper.VerifyCalculatedTotalValues(closeoutDataList[0]);
    }

    [Then(@"all Calculated Crew Rate totals should be calculated correctly")]
    public void ThenAllCalculatedCrewRateTotalsShouldBeCalculatedCorrectly()
    {
      _directLaborHelper.VerifyCalculatedValuesForCalculatedCrewRate(closeoutDataList[4]);
    }

    [Given(@"the estimator adds average crew rate for direct labor")]
    public void GivenTheEstimatorAddsAverageCrewRateForDirectLabor()
    {
      WhenTheEstimatorAddsAverageCrewRateForDirectLabor();
    }

    [Given(@"the estimator adds calculated crew rate for direct labor")]
    public void GivenTheEstimatorAddsCalculatedCrewRateForDirectLabor()
    {
      WhenTheEstimatorAddsCalculatedCrewRateForDirectLabor();
    }


    [When(@"the estimator edits average crew rate for direct labor")]
    public void WhenTheEstimatorEditsAverageCrewRateForDirectLabor()
    {
      _directLaborHelper.AddAverageCrewRate(closeoutDataList[1]);
    }

    [When(@"the estimator edits calculated crew rate for direct labor")]
    public void WhenTheEstimatorEditsCalculatedCrewRateForDirectLabor()
    {
      _directLaborHelper.AddCalculatedCrewRate(closeoutDataList[5]);
    }

    [Then(@"all totals should be calculated correctly based on edited values")]
    public void ThenAllTotalsShouldBeCalculatedCorrectlyBasedOnEditedValues()
    {
      _directLaborHelper.VerifyCalculatedTotalValues(closeoutDataList[1]);
    }

    [Then(@"all Calculated Crew Rate edited totals should be calculated correctly")]
    public void ThenAllCalculatedCrewRateEditedTotalsShouldBeCalculatedCorrectly()
    {
      _directLaborHelper.VerifyCalculatedValuesForCalculatedCrewRate(closeoutDataList[5]);
    }

    [When(@"the estimator deletes average crew rate for direct labor")]
    public void WhenTheEstimatorDeletesAverageCrewRateForDirectLabor()
    {
      _directLaborHelper.AddAverageCrewRate(closeoutDataList[2]);
    }

    [When(@"the estimator deletes calculated crew rate for direct labor")]
    public void WhenTheEstimatorDeletesCalculatedCrewRateForDirectLabor()
    {
      _directLaborPage.ClickDeleteIcon();
    }

    [Then(@"all totals should be calculated correctly")]
    public void ThenAllTotalsShouldBeCalculatedCorrectly()
    {
      _directLaborHelper.VerifyCalculatedTotalValues(closeoutDataList[2]);
    }

    [Then(@"all Deleted Calculated Crew Rate totals should be calculated correctly")]
    public void ThenAllDeletedCalculatedCrewRateTotalsShouldBeCalculatedCorrectly()
    {
      _directLaborHelper.VerifyCalculatedValuesForCalculatedCrewRate(closeoutDataList[6]);
    }

    [Given(@"the estimator creates a project,estimate and navigates to closeout page")]
    public void GivenTheEstimatorCreatesAProjectEstimateAndNavigatesToCloseoutPage()
    {
      _commonHelper.CommonStepsToNavigateToCloseout();
    }

    [Given(@"the estimator navigates to direct labor page")]
    public void GivenTheEstimatorNavigatesToDirectLaborPage()
    {
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickDirectLabor();
    }

    [When(@"the estimator clicks on Back to Labor link")]
    public void WhenTheEstimatorClicksOnBackToLaborLink()
    {
      _directLaborPage.ClickBackToLaborLink();
    }

    [Then(@"the estimator gets navigated to labor page")]
    public void ThenTheEstimatorGetsNavigatedToLaborPage()
    {
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/labor"), _navigationHelper.GetCurrentUrl());
      _laborPage.IsDirectLaborButtonVisible();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator clicks on View link in Direct Labor section")]
    public void WhenTheEstimatorClicksOnViewLinkInDirectLaborSection()
    {
      _finalPricingPage.ClickDirectLaborViewLink();
    }

    [Given(@"the estimator clicks on closeout direct labor and adds average crew rate")]
    public void GivenTheEstimatorClicksOnCloseoutDirectLaborAndAddsAverageCrewRate()
    {
      _navigationMenuPage.ClickCloseoutLink();
      WhenTheEstimatorAddsAverageCrewRateForDirectLabor();
    }

    [Given(@"the estimator clicks on closeout direct labor and adds calculated crew rate")]
    public void GivenTheEstimatorClicksOnCloseoutDirectLaborAndAddsCalculatedCrewRate()
    {
      _navigationMenuPage.ClickCloseoutLink();
      WhenTheEstimatorAddsCalculatedCrewRateForDirectLabor();
    }

  }
}
