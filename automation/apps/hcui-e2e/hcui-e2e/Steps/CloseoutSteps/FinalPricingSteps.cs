using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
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
    private FinalPricingPage _finalPricingPage;
    private FinalPricingHelper _finalPricingHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/FinalPricing.json"));
    private int index = 1;
    public FinalPricingSteps(FinalPricingPage finalPricingPage, FinalPricingHelper finalPricingHelper, CommonHelper commonHelper)
    {
      _finalPricingPage = finalPricingPage;
      _finalPricingHelper = finalPricingHelper;
      _commonHelper = commonHelper;
    }

    [Given(@"the estimator navigates to Final Pricing page after takenoff an item and added general expenses")]
    public void GivenTheEstimatorNavigatesToFinalPricingPageAfterTakenoffAnItemAndAddedGeneralExpenses()
    {
      _commonHelper.CommonStepsToTakeoffCustomItemAndAddGeneralExpenseAndNavigateToFinalPricing();
    }

    [Given(@"the estimator navigates to Final Pricing page after takenoff an item and added rental equipment")]
    public void GivenTheEstimatorNavigatesToFinalPricingPageAfterTakenoffAnItemAndAddedRentalEquipment()
    {
      _commonHelper.CommonStepsToTakeoffCustomItemAndAddRentalEquipmentAndNavigateToFinalPricing();
    }

    [Given(@"the estimator navigates to Final Pricing page after takenoff an item and added subcontractors")]
    public void GivenTheEstimatorNavigatesToFinalPricingPageAfterTakenoffAnItemAndAddedSubcontractors()
    {
      _commonHelper.CommonStepsToTakeoffCustomItemAndAddSubcontractorsAndNavigateToFinalPricing();
    }

    [When(@"the estimator adds an adjustment to general expenses")]
    public void WhenTheEstimatorAddsAnAdjustmentToGeneralExpenses()
    {
      _finalPricingPage.EnterAdjustment(closeoutDataList[0].Adjustment, index);
    }

    [When(@"the estimator adds an adjustment to rental equipment")]
    public void WhenTheEstimatorAddsAnAdjustmentToRentalEquipment()
    {
      _finalPricingPage.EnterAdjustment(closeoutDataList[2].Adjustment, index-1);
    }

    [When(@"the estimator adds an adjustment to subcontractors")]
    public void WhenTheEstimatorAddsAnAdjustmentToSubcontractors()
    {
      _finalPricingPage.EnterAdjustment(closeoutDataList[4].Adjustment, index+1);
    }

    [When(@"the estimator Edit an adjustment to general expenses")]
    public void WhenTheEstimatorEditAnAdjustmentToGeneralExpenses()
    {
      WhenTheEstimatorAddsAnAdjustmentToGeneralExpenses();
      _finalPricingPage.EnterAdjustment(closeoutDataList[1].Adjustment, index);
    }

    [When(@"the estimator Edit an adjustment to rental equipment")]
    public void WhenTheEstimatorEditAnAdjustmentToRentalEquipment()
    {
      WhenTheEstimatorAddsAnAdjustmentToRentalEquipment();
      _finalPricingPage.EnterAdjustment(closeoutDataList[3].Adjustment, index-1);
    }

    [When(@"the estimator Edit an adjustment to subcontractors")]
    public void WhenTheEstimatorEditAnAdjustmentToSubcontractors()
    {
      WhenTheEstimatorAddsAnAdjustmentToSubcontractors();
      _finalPricingPage.EnterAdjustment(closeoutDataList[5].Adjustment, index+1);
    }


    [Then(@"Final General Expense, Project Total, Total Labor Hours should be calculated correctly")]
    public void ThenAllTotalsShouldBeCalculatedCorrectlyUpdated()
    {
      _finalPricingHelper.GeneralExpensesAdjustment(closeoutDataList[0]);
    }

    [Then(@"Final Rental Equipment, Project Total, Total Labor Hours should be calculated correctly")]
    public void ThenFinalRentalEquipmentProjectTotalTotalLaborHoursShouldBeCalculatedCorrectly()
    {
      _finalPricingHelper.RentalEquipmentAdjustment(closeoutDataList[2]);
    }

    [Then(@"Final subcontractors, Project Total, Total Labor Hours should be calculated correctly")]
    public void ThenFinalSubcontractorsProjectTotalTotalLaborHoursShouldBeCalculatedCorrectly()
    {
      _finalPricingHelper.SubcontractorsAdjustment(closeoutDataList[4]);
    }


    [Then(@"Final General Expense, Project Total, Total Labor Hours should be updated correctly")]
    public void ThenFinalGeneralExpenseProjectTotalTotalLaborHoursShouldBeUpdatedCorrectly()
    {
      _finalPricingHelper.GeneralExpensesAdjustment(closeoutDataList[1]);
    }

    [Then(@"Final Rental Equipment, Project Total, Total Labor Hours should be updated correctly")]
    public void ThenFinalRentalEquipmentProjectTotalTotalLaborHoursShouldBeUpdatedCorrectly()
    {
      _finalPricingHelper.RentalEquipmentAdjustment(closeoutDataList[3]);
    }
    [Then(@"Final subcontractors, Project Total, Total Labor Hours should be updated correctly")]
    public void ThenFinalSubcontractorsProjectTotalTotalLaborHoursShouldBeUpdatedCorrectly()
    {
      _finalPricingHelper.SubcontractorsAdjustment(closeoutDataList[5]);
    }

  }
}
