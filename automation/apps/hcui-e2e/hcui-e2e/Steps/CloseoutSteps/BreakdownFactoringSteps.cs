using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TechTalk.SpecFlow;
using Xunit.Sdk;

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
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/BreakdownFactoring.json"));
    public BreakdownFactoringSteps(NavigationMenuPage navigationMenuPage, LaborPage laborPage, BreakdownFactoringHelper breakdownFactoringHelper, BreakdownFactoringPage breakdownFactoringPage,FinalPricingPage finalPricingPage, WaitHelper waitHelper)
    {
      _navigationMenuPage = navigationMenuPage;
      _laborPage = laborPage;
      _breakdownFactoringHelper = breakdownFactoringHelper;
      _breakdownFactoringPage = breakdownFactoringPage;
      _finalPricingPage = finalPricingPage;
      _waitHelper = waitHelper;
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
    }

    [When(@"the estimator clicks on View link in Breakdown Factoring section")]
    public void WhenTheEstimatorClicksOnViewLinkInBreakdownFactoringSection()
    {
      _finalPricingPage.ClickBreakdownFactoringViewLink();
    }
  }
}
