using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Microsoft.AspNetCore.Mvc.Razor;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.CloseoutSteps
{
  [Binding]
  public class IndirectLaborSteps
  {
    private IndirectLaborHelper _indirectLaborHelper;
    private IndirectLaborPage _indirectLaborPage;
    private FinalPricingPage _finalPricingPage;
    private ProjectHelper _projectHelper;
    private WaitHelper _waitHelper;
    private NavigationMenuPage _navigationMenuPage;
    private LaborPage _laborPage;
    private EstimateHelper _estimateHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/IndirectLabor.json"));
    public IndirectLaborSteps(IndirectLaborHelper indirectLaborHelper, IndirectLaborPage indirectLaborPage, FinalPricingPage finalPricingPage,ProjectHelper projectHelper,WaitHelper waitHelper, NavigationMenuPage navigationMenuPage, LaborPage laborPage, EstimateHelper estimateHelper)
    {
      _indirectLaborHelper = indirectLaborHelper;
      _indirectLaborPage = indirectLaborPage;
      _finalPricingPage = finalPricingPage;
      _projectHelper = projectHelper;
      _waitHelper = waitHelper;
      _navigationMenuPage = navigationMenuPage;
      _laborPage = laborPage;
      _estimateHelper = estimateHelper;
    }

    [When(@"the estimator adds indirect labor")]
    public void WhenTheEstimatorAddsIndirectLabor()
    {
      _indirectLaborHelper.AddIndirectLabor(closeoutDataList[0],0);
    }

    [Then(@"indirect labor should be calculated based on added value")]
    public void ThenIndirectLaborShouldBeCalculatedBasedOnAddedValue()
    {
      _indirectLaborHelper.VerifyCalculatedTotalValues(closeoutDataList[0]);
    }
    [Given(@"the estimator adds indirect labor")]
    public void GivenTheEstimatorAddsIndirectLabor()
    {
      WhenTheEstimatorAddsIndirectLabor();
    }

    [When(@"the estimator edits indirect labor")]
    public void WhenTheEstimatorEditsIndirectLabor()
    {
      _indirectLaborHelper.EditIndirectLabor(closeoutDataList[1], 3);
    }

    [Then(@"indirect labor should be calculated based on edited value")]
    public void ThenIndirectLaborShouldBeCalculatedBasedOnEditedValue()
    {
      _indirectLaborHelper.VerifyCalculatedTotalValues(closeoutDataList[1]);
    }
    [When(@"the estimator deletes indirect labor")]
    public void WhenTheEstimatorDeletesIndirectLabor()
    {
      _indirectLaborHelper.DeleteIndirectLabor(3);
    }
    [Then(@"indirect labor should be deleted from the grid")]
    public void ThenIndirectLaborShouldBeDeletedFromTheGrid()
    {
      Assert.Equal(3, _indirectLaborPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
    }
    [When(@"the estimator clicks on Back to Labor link from indirect labor page")]
    public void WhenTheEstimatorClicksOnBackToLaborLinkFromIndirectLaborPage()
    {
      _indirectLaborPage.ClickBackToLaborLink();
      _waitHelper.PowerNap("large");
    }
    [When(@"the estimator clicks on View link in Indirect Labor section")]
    public void WhenTheEstimatorClicksOnViewLinkInIndirectLaborSection()
    {
      _finalPricingPage.ClickIndirectLaborViewLink();
    }

    [Given(@"the estimator navigates to closeout indirect labor and adds indirect labor")]
    public void GivenTheEstimatorNavigatesToCloseoutIndirectLaborAndAddsIndirectLabor()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickIndirectLabor();
      GivenTheEstimatorAddsIndirectLabor();
      _estimateHelper.NavigateToEstimates();
    }
  }
}
