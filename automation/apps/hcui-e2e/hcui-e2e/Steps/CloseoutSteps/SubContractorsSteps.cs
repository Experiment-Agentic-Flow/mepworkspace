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
  public class SubContractorsSteps
  {
    private CommonHelper _commonHelper;
    private EstimateHelper _estimateHelper;
    private NavigationMenuPage _navigationMenuPage;
    private WaitHelper _waitHelper;
    private SubContractorsHelper _subContractorsHelper;
    private SubContractorsPage _subContractorsPage;
    private FinalPricingPage _finalPricingPage;
    private ProjectHelper _projectHelper;
    private NavigationHelper _navigationHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/SubContractors.json"));
    public SubContractorsSteps(NavigationMenuPage navigationMenuPage, CommonHelper commonHelper, WaitHelper waitHelper, EstimateHelper estimateHelper, SubContractorsHelper subContractorsHelper, SubContractorsPage subContractorsPage, FinalPricingPage finalPricingPage, ProjectHelper projectHelper, NavigationHelper navigationHelper)
    {
      _subContractorsHelper = subContractorsHelper;
      _subContractorsPage = subContractorsPage;
      _finalPricingPage = finalPricingPage;
      _projectHelper = projectHelper;
      _navigationHelper = navigationHelper;
      _waitHelper = waitHelper;
      _estimateHelper = estimateHelper;
      _navigationMenuPage = navigationMenuPage;
      _commonHelper = commonHelper;
    }

    [Given(@"the estimator adds a new Sub-Contractor in template estimate")]
    public void GivenTheEstimatorAddsANewSub_ContractorInTemplateEstimate()
    {
      _commonHelper.CommonStepsToCreateProject();
      _estimateHelper.CreateTemplateEstimate();
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickSubContractorsLink();
      _subContractorsHelper.AddSubContractorsGroup(closeoutDataList[0]);
      _subContractorsHelper.AddQuote(closeoutDataList[0]);
      _subContractorsHelper.EnterAndUseQuoteValues(closeoutDataList[0]);
      _waitHelper.PowerNap("large");
      _estimateHelper.NavigateToEstimates();
    }

    [Then(@"Closeout Sub-Contractor details in newly created estimate equal to the original estimate")]
    public void ThenCloseoutSub_ContractorDetailsInNewlyCreatedEstimateEqualToTheOriginalEstimate()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickSubContractorsLink();
      _subContractorsHelper.VerifySubcontractorValues(closeoutDataList[1]);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator adds a sub-contractor group and quote")]
    public void WhenTheEstimatorAddsASub_ContractorGroupAndQuote()
    {
      _subContractorsHelper.AddSubContractorsGroup(closeoutDataList[0]);
      _subContractorsHelper.AddQuote(closeoutDataList[0]);
      _subContractorsHelper.EnterAndUseQuoteValues(closeoutDataList[0]);
    }

    [Then(@"the sub-contractor group should be added and totals should be calculated")]
    public void ThenTheSub_ContractorGroupShouldBeAddedAndTotalsShouldBeCalculated()
    {
      _subContractorsHelper.VerifyCalculatedTotalValues(closeoutDataList[0]);
    }
    [Given(@"the estimator adds a sub-contractor group and quote")]
    public void GivenTheEstimatorAddsASub_ContractorGroupAndQuote()
    {
      WhenTheEstimatorAddsASub_ContractorGroupAndQuote();
    }

    [When(@"the estimator deletes the quote")]
    public void WhenTheEstimatorDeletesTheQuote()
    {
      _subContractorsHelper.DeleteQuote();
    }

    [Then(@"the sub-contractor quote should be deleted")]
    public void ThenTheSub_ContractorQuoteShouldBeDeleted()
    {
      Assert.False(_subContractorsPage.IsQuoteNameDisplayed(closeoutDataList[0].SubContractorName));
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator deletes the sub-contractor group")]
    public void WhenTheEstimatorDeletesTheSub_ContractorGroup()
    {
      _subContractorsHelper.DeleteSubContractorGroup();
    }

    [Then(@"the sub-contractor group should be deleted")]
    public void ThenTheSub_ContractorGroupShouldBeDeleted()
    {
      Assert.True(_subContractorsPage.IsAddQuoteButtonNotDisplayed());
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator clicks on View link in Sub-Contractors section")]
    public void WhenTheEstimatorClicksOnViewLinkInSub_ContractorsSection()
    {
      _finalPricingPage.ClickSubContractorsViewLink();
    }

    [Then(@"the estimator gets navigated to sub-contractors page")]
    public void ThenTheEstimatorGetsNavigatedToSub_ContractorsPage()
    {
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/sub-contractors"), _navigationHelper.GetCurrentUrl());
      _subContractorsPage.IsAddSubContractorGroupButtonVisible();
      _projectHelper.DeleteAllProjects();
    }
  }
}
