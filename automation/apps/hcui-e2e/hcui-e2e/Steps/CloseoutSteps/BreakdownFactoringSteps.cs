using hcui_e2e.Helpers.Closeout;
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
  public class BreakdownFactoringSteps
  {
    private NavigationMenuPage _navigationMenuPage;
    private LaborPage _laborPage;
    private BreakdownFactoringHelper _breakdownFactoringHelper;
    private BreakdownFactoringPage _breakdownFactoringPage;
    private FinalPricingPage _finalPricingPage;
    private WaitHelper _waitHelper;
    private ProjectHelper _projectHelper;
    private EstimateHelper _estimateHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/BreakdownFactoring.json"));
    public BreakdownFactoringSteps(NavigationMenuPage navigationMenuPage, LaborPage laborPage, BreakdownFactoringHelper breakdownFactoringHelper, BreakdownFactoringPage breakdownFactoringPage,FinalPricingPage finalPricingPage, WaitHelper waitHelper,ProjectHelper projectHelper, EstimateHelper estimateHelper)
    {
      _navigationMenuPage = navigationMenuPage;
      _laborPage = laborPage;
      _breakdownFactoringHelper = breakdownFactoringHelper;
      _breakdownFactoringPage = breakdownFactoringPage;
      _finalPricingPage = finalPricingPage;
      _waitHelper = waitHelper;
      _projectHelper = projectHelper;
      _estimateHelper = estimateHelper;
    }

    [When(@"the estimator navigates to labor breakdown factoring page")]
    public void WhenTheEstimatorNavigatesToLaborBreakdownFactoringPage()
    {
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickBreakdownFactoring();
      _waitHelper.PowerNap("large");
    }

    [Then(@"all totals should be calculated correctly based on default global factor value")]
    public void ThenAllTotalsShouldBeCalculatedCorrectlyBasedOnDefaultGlobalFactorValue()
    {
      _breakdownFactoringHelper.VerifyCalculatedTotalValues(closeoutDataList[0]);
    }

    [When(@"the estimator edits global factor for breakdown factoring")]
    public void WhenTheEstimatorEditsGlobalFactorForBreakdownFactoring()
    {
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickBreakdownFactoring();
      _breakdownFactoringHelper.EditGlobalFactor(closeoutDataList[1]);
    }

    [Then(@"all totals should be calculated correctly based on edited global factor value")]
    public void ThenAllTotalsShouldBeCalculatedCorrectlyBasedOnEditedGlobalFactorValue()
    {
      _breakdownFactoringHelper.VerifyCalculatedTotalValues(closeoutDataList[1]);
    }

    [Given(@"the estimator navigates to labor breakdown factoring page")]
    public void GivenTheEstimatorNavigatesToLaborBreakdownFactoringPage()
    {
      WhenTheEstimatorNavigatesToLaborBreakdownFactoringPage();
    }

    [When(@"the estimator clicks on Back to Labor link from breakdown factoring page")]
    public void WhenTheEstimatorClicksOnBackToLaborLinkFromBreakdownFactoringPage()
    {
      _breakdownFactoringPage.ClickBackToLaborLink();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator clicks on View link in Breakdown Factoring section")]
    public void WhenTheEstimatorClicksOnViewLinkInBreakdownFactoringSection()
    {
      _finalPricingPage.ClickBreakdownFactoringViewLink();
    }

    [When(@"the estimator adds a drawing breakdown")]
    public void WhenTheEstimatorAddsADrawingBreakdown()
    {
      _breakdownFactoringHelper.AddaBreakdown(closeoutDataList[2].Breakdown);
    }

    [Then(@"drawing breakdown should be calculated based on default drawing factor value")]
    public void ThenDrawingBreakdownShouldBeCalculatedBasedOnDefaultDrawingFactorValue()
    {
      _breakdownFactoringHelper.VerifyCalculatedTotalValuesForDrawingBreakdown(closeoutDataList[2]);
    }

    [Given(@"the estimator adds a drawing breakdown")]
    public void GivenTheEstimatorAddsADrawingBreakdown()
    {
      WhenTheEstimatorAddsADrawingBreakdown();
    }

    [When(@"the estimator edits drawing factor for drawing breakdown")]
    public void WhenTheEstimatorEditsDrawingFactorForDrawingBreakdown()
    {
      _breakdownFactoringHelper.EditDrawingFactor(closeoutDataList[3]);
    }

    [Then(@"drawing breakdown should be calculated based on edited drawing factor value")]
    public void ThenDrawingBreakdownShouldBeCalculatedBasedOnEditedDrawingFactorValue()
    {
      _breakdownFactoringHelper.VerifyCalculatedTotalValuesForDrawingBreakdown(closeoutDataList[3]);
    }

    [When(@"the estimator deletes drawing breakdown")]
    public void WhenTheEstimatorDeletesDrawingBreakdown()
    {
      _breakdownFactoringHelper.DeleteBreakdown();
    }

    [Then(@"drawing breakdown should be deleted")]
    public void ThenDrawingBreakdownShouldBeDeleted()
    {
      Assert.True(_breakdownFactoringPage.IsRemoveBreakdownTextDisplayed());
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator clicks on closeout breakdown factoring and edits global factor")]
    public void GivenTheEstimatorClicksOnCloseoutBreakdownFactoringAndEditsGlobalFactor()
    {
      _navigationMenuPage.ClickCloseoutLink();
      WhenTheEstimatorEditsGlobalFactorForBreakdownFactoring();
    }
    [Given(@"the estimator adds area breakdown in closeout breakdown factoring page")]
    [When(@"the estimator adds area breakdown in closeout breakdown factoring page")]
    public void WhenTheEstimatorAddsAreaBreakdownInCloseoutBreakdownFactoringPage()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickLabourLink();
      _laborPage.WaitUntilValuesAreVisible();
      _laborPage.ClickBreakdownFactoring();
      _waitHelper.PowerNap("large");
      _breakdownFactoringHelper.AddaBreakdown("Area");
    }

    [Then(@"No Data should be displayed in the workbreakdown")]
    public void ThenNoDataShouldBeDisplayedInTheWorkbreakdown()
    {
      Assert.True(_breakdownFactoringPage.IsNoDataTextInGridDisplayed());
      _projectHelper.DeleteAllProjects();
    }

    [When("the estimator edits work breakdown factor in closeout")]
    public void WhenTheEstimatorEditsWorkBreakdownFactorInCloseout()
    {
      _breakdownFactoringHelper.EditWorkBreakdownFactor(closeoutDataList[7]);
    }

    [When("the estimator deletes area breakdown")]
    public void WhenTheEstimatorDeletesAreaBreakdown()
    {
      _breakdownFactoringHelper.DeleteBreakdown();
    }

  }
}
