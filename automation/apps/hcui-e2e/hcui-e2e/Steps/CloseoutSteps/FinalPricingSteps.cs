using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.CloseoutSteps
{
  [Binding]
  public class FinalPricingSteps
  {
    private CommonHelper _commonHelper;
    private CloseoutPage _closeoutPage; 
    private FinalPricingPage _finalPricingPage;
    private FinalPricingHelper _finalPricingHelper;
    private ProjectHelper _projectHelper;
    private WaitHelper _waitHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/FinalPricing.json"));
    private int index = 1;

    public FinalPricingSteps(FinalPricingPage finalPricingPage, FinalPricingHelper finalPricingHelper, ProjectHelper projectHelper, WaitHelper waitHelper, CloseoutPage closeoutPage, CommonHelper commonHelper)
    {
      _finalPricingPage = finalPricingPage;
      _finalPricingHelper = finalPricingHelper;
      _projectHelper = projectHelper;
      _closeoutPage = closeoutPage;
      _waitHelper = waitHelper;
      _commonHelper = commonHelper;
    }

    [Given(@"the estimator navigates to Final Pricing page after takenoff an item and added general expenses")]
    public void GivenTheEstimatorNavigatesToFinalPricingPageAfterTakenoffAnItemAndAddedGeneralExpenses()
    {
      _commonHelper.CommonStepsToTakeoffCustomItemAndAddGeneralExpenseAndNavigateToFinalPricing();
    }

    [When(@"the estimator adds an adjustment to general expenses")]
    public void WhenTheEstimatorAddsAnAdjustmentToGeneralExpenses()
    {
      _finalPricingPage.EnterAdjustment(closeoutDataList[0].Adjustment, index);
    }

    [When(@"the estimator Edit an adjustment to general expenses")]
    public void WhenTheEstimatorEditAnAdjustmentToGeneralExpenses()
    {
      WhenTheEstimatorAddsAnAdjustmentToGeneralExpenses();
      _finalPricingPage.EnterAdjustment(closeoutDataList[1].Adjustment, index);
    }

    [Then(@"Final General Expense, Project Total, Total Labor Hours should be calculated correctly")]
    public void ThenAllTotalsShouldBeCalculatedCorrectlyUpdated()
    {
      _finalPricingHelper.GeneralExpensesAdjustment(closeoutDataList[0]);
    }

    [Then(@"Final General Expense, Project Total, Total Labor Hours should be updated correctly")]
    public void ThenFinalGeneralExpenseProjectTotalTotalLaborHoursShouldBeUpdatedCorrectly()
    {
      _finalPricingHelper.GeneralExpensesAdjustment(closeoutDataList[1]);
    }
  }
}
