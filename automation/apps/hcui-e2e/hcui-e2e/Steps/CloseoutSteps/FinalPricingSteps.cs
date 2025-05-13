using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.CloseoutSteps
{
  [Binding]
  public class FinalPricingSteps
  {
    private CommonHelper _commonHelper;
    private FinalPricingHelper _finalPricingHelper;
    private FinalPricingPage _finalPricingPage;
    private List<CloseoutLineItemData> breakdownFactoringDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/BreakdownFactoring.json"));
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/FinalPricing.json"));
    private List<CloseoutLineItemData> directLaborDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/DirectLabor.json"));
    private List<CloseoutLineItemData> indirectLaborDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/IndirectLabor.json"));
    private NavigationMenuPage _navigationMenuPage;
    private Spinners _spinner;
    private ProjectHelper _projectHelper;
    private int index = 1;

    public FinalPricingSteps(
      CommonHelper commonHelper, NavigationMenuPage navigationMenuPage, Spinners spinner,
      FinalPricingPage finalPricingPage, FinalPricingHelper finalPricingHelper, ProjectHelper projectHelper
      )
    {
      _commonHelper = commonHelper;
      _finalPricingHelper = finalPricingHelper;
      _finalPricingPage = finalPricingPage;
      _navigationMenuPage = navigationMenuPage;
      _spinner = spinner;
      _projectHelper = projectHelper;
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
      _finalPricingPage.EnterAdjustment(closeoutDataList[2].Adjustment, index - 1);
    }

    [When(@"the estimator adds an adjustment to subcontractors")]
    public void WhenTheEstimatorAddsAnAdjustmentToSubcontractors()
    {
      _finalPricingPage.EnterAdjustment(closeoutDataList[4].Adjustment, index + 1);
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
      _finalPricingPage.EnterAdjustment(closeoutDataList[3].Adjustment, index - 1);
    }

    [When(@"the estimator Edit an adjustment to subcontractors")]
    public void WhenTheEstimatorEditAnAdjustmentToSubcontractors()
    {
      WhenTheEstimatorAddsAnAdjustmentToSubcontractors();
      _finalPricingPage.EnterAdjustment(closeoutDataList[5].Adjustment, index + 1);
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

    [When(@"the estimator navigates to final pricing")]
    public void WhenTheEstimatorNavigatesToFinalPricing()
    {
      _navigationMenuPage.ClickFinalPricingLink();
      _finalPricingPage.IsDownloadEstimateButtonEnabled();
      _finalPricingPage.IsDownloadEstimateButtonVisible();
      _finalPricingPage.IsDownloadEstimateButtonEnabled();
    }

    [Then(@"material calculations should be displayed correctly")]
    public void ThenMaterialCalculationsShouldBeDisplayedCorrectly()
    {
      _finalPricingHelper.MaterialCalculations(closeoutDataList[6]);
    }

    // CI/CD Issue: Getting ElementNotInteractableException while entering Tax, Overhead, and Markup for Material.
    //This method will be updated later based on CI/CD results.

    [When(@"the estimator enters tax,overhead,markup for material")]
    public void WhenTheEstimatorEntersTaxOverheadMarkupForMaterial()
    {
      _finalPricingPage.IsTaxFieldInteractable();
      _finalPricingPage.EnterTax(closeoutDataList[7].Tax, 0);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _finalPricingPage.IsOverheadFieldInteractable();
      _finalPricingPage.EnterOverhead(closeoutDataList[7].Overhead, 0);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _finalPricingPage.IsMarkupFieldInteractable();
      _finalPricingPage.EnterMarkup(closeoutDataList[7].Markup, 0);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    [Then(@"material calculations should be displayed correctly after tax,overhead,markup")]
    public void ThenMaterialCalculationsShouldBeDisplayedCorrectlyAfterTaxOverheadMarkup()
    {
      _finalPricingHelper.MaterialCalculations(closeoutDataList[7]);
    }

    [Given(@"the estimator adds labor details")]
    public void GivenTheEstimatorAddsLaborDetails()
    {
      _finalPricingHelper.AddLaborDetails(directLaborDataList[0], breakdownFactoringDataList[1], indirectLaborDataList[0]);
      _navigationMenuPage.ClickCloseoutLink();
    }

    [Then(@"labor calculations should be displayed correctly")]
    public void ThenLaborCalculationsShouldBeDisplayedCorrectly()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _finalPricingPage.IsDownloadEstimateButtonVisible();
      _finalPricingHelper.LaborCalculations(closeoutDataList[8]);
    }

    // CI/CD Issue: Getting ElementNotInteractableException while entering Tax, Overhead, and Markup for Material.
    //This method will be updated later based on CI/CD results.

    [When(@"the estimator enters tax,overhead,markup for labor")]
    public void WhenTheEstimatorEntersTaxOverheadMarkupForLabor()
    {
      _finalPricingPage.IsTaxFieldInteractable();
      _finalPricingPage.EnterTax(closeoutDataList[9].Tax, 1);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _finalPricingPage.IsOverheadFieldInteractable();
      _finalPricingPage.EnterOverhead(closeoutDataList[9].Overhead, 1);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _finalPricingPage.IsMarkupFieldInteractable();
      _finalPricingPage.EnterMarkup(closeoutDataList[9].Markup, 1);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    [Then(@"labor calculations should be displayed correctly after tax,overhead,markup")]
    public void ThenLaborCalculationsShouldBeDisplayedCorrectlyAfterTaxOverheadMarkup()
    {
      _finalPricingHelper.LaborCalculations(closeoutDataList[9]);
    }

    [Given(@"the estimator navigates to closeout final pricing and adds final pricing details")]
    public void GivenTheEstimatorNavigatesToCloseoutFinalPricingAndAddsFinalPricingDetails()
    {
      _finalPricingHelper.AddFinalPricingDetails(closeoutDataList[10]);
    }

    [Then(@"the estimate is created with the same final pricing details")]
    public void ThenTheEstimateIsCreatedWithTheSameFinalPricingDetails()
    {
      _finalPricingHelper.FinalPricingCalculations(closeoutDataList[11]);
    }
  }
}
