using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class FinalPricingHelper
  {
    private GeneralExpensesPage _generalExpensesPage;
    private FinalPricingPage _finalPricingPage;
    private WaitHelper _waitHelper;
    private int addIndexRow;
    private int editIndexRow = 2;

    public FinalPricingHelper(GeneralExpensesPage generalExpensesPage,  WaitHelper waitHelper, FinalPricingPage finalPricingPage)
    {
      _generalExpensesPage = generalExpensesPage;
      _waitHelper = waitHelper;
      _finalPricingPage = finalPricingPage;
    }
    public void AddGeneralExpensesAdjustment(CloseoutLineItemData addEstimateLineItemData)
    {
      _waitHelper.PowerNap("small");
     // _finalPricingPage.EnterDescription(addEstimateLineItemData.GeneralExpense);
    }
    public void EditAGeneralExpensesAdjustment(CloseoutLineItemData editEstimateLineItemData)
    {
      _waitHelper.PowerNap("small");
    //  _finalPricingPage.EditDescription(editEstimateLineItemData.GeneralExpense, editIndexRow);
    }
  }
}
