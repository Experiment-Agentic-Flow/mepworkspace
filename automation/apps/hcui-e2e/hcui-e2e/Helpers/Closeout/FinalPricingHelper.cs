using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Xunit;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class FinalPricingHelper
  {
    private CloseoutPage _closeoutPage;
    private FinalPricingPage _finalPricingPage;
    private ProjectHelper _projectHelper;
    private WaitHelper _waitHelper;
    public FinalPricingHelper(CloseoutPage closeoutPage, WaitHelper waitHelper, ProjectHelper projectHelper, FinalPricingPage finalPricingPage)
    {
      _closeoutPage = closeoutPage;
      _waitHelper = waitHelper;
      _finalPricingPage = finalPricingPage;
      _projectHelper = projectHelper;
    }
    public void GeneralExpensesAdjustment(CloseoutLineItemData addGeneralExpensesAdjustmentData)
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(addGeneralExpensesAdjustmentData.GeneralExpense, _finalPricingPage.ReturnTotalGeneralExpenseAfterAdjustment());
      Assert.Equal(addGeneralExpensesAdjustmentData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(addGeneralExpensesAdjustmentData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }
  }
}

