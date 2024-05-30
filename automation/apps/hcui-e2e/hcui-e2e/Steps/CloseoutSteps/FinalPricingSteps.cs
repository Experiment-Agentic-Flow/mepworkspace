using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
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
  public class FinalPricingSteps
  {
    private CommonHelper _commonHelper;
    private CloseoutPage _closeoutPage; 
    private FinalPricingPage _finalPricingPage;
    private NavigationHelper _navigationHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private RentalEquipmentHelper _rentalEquipmentHelper;
    private RentalEquipmentPage _rentalEquipmentPage;
    private GeneralExpensesPage _generalExpensesPage;
    private WaitHelper _waitHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/FinalPricing.json"));
    private int index = 1;
    private int selectRowIndex = 2;
    public FinalPricingSteps(FinalPricingPage finalPricingPage, ProjectHelper projectHelper, RentalEquipmentHelper rentalEquipmentHelper, RentalEquipmentPage rentalEquipmentPage, WaitHelper waitHelper, CloseoutPage closeoutPage, GeneralExpensesPage generalExpensesPage, NavigationHelper navigationHelper, NavigationMenuPage navigationMenuPage, CommonHelper commonHelper)
    {
      _finalPricingPage = finalPricingPage;
      _projectHelper = projectHelper;
      _closeoutPage = closeoutPage;
      _rentalEquipmentHelper = rentalEquipmentHelper;
      _rentalEquipmentPage = rentalEquipmentPage;
      _generalExpensesPage = generalExpensesPage;
      _waitHelper = waitHelper;
      _navigationHelper = navigationHelper;
      _navigationMenuPage = navigationMenuPage;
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
      _waitHelper.PowerNap("medium");
      Assert.Equal(closeoutDataList[0].GeneralExpense, _finalPricingPage.ReturnTotalGeneralExpenseAfterAdjustment());
      Assert.Equal(closeoutDataList[0].ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(closeoutDataList[0].TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Final General Expense, Project Total, Total Labor Hours should be updated correctly")]
    public void ThenFinalGeneralExpenseProjectTotalTotalLaborHoursShouldBeUpdatedCorrectly()
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(closeoutDataList[1].GeneralExpense, _finalPricingPage.ReturnTotalGeneralExpenseAfterAdjustment());
      Assert.Equal(closeoutDataList[1].ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(closeoutDataList[1].TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }
  }
}
