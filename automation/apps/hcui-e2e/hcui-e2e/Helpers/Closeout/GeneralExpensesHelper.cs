using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class GeneralExpensesHelper
  {
    private GeneralExpensesPage _generalExpensesPage;
    private WaitHelper _waitHelper;
    private int addIndexRow;
    private int editIndexRow = 2;

    public GeneralExpensesHelper(GeneralExpensesPage generalExpensesPage, WaitHelper waitHelper)
    {
      _generalExpensesPage = generalExpensesPage;
      _waitHelper = waitHelper;
    }
    public void AddANewGeneralExpenses(CloseoutLineItemData addEstimateLineItemData)
    {
      _waitHelper.PowerNap("small");
      _generalExpensesPage.EnterDescription(addEstimateLineItemData.GeneralExpense);
      _generalExpensesPage.EnterQuantity(addEstimateLineItemData.Quantity, addIndexRow);
      _generalExpensesPage.EnterCost(addEstimateLineItemData.Cost, addIndexRow);
      _generalExpensesPage.EnterTax(addEstimateLineItemData.Tax, addIndexRow);
      _generalExpensesPage.EnterOverhead(addEstimateLineItemData.Overhead, addIndexRow);
      _generalExpensesPage.EnterMarkup(addEstimateLineItemData.Markup, addIndexRow);
    }

    public void EditAGeneralExpenses(CloseoutLineItemData editEstimateLineItemData)
    {
      _waitHelper.PowerNap("small");
      _generalExpensesPage.EditDescription(editEstimateLineItemData.GeneralExpense, editIndexRow);
      _generalExpensesPage.EnterQuantity(editEstimateLineItemData.Quantity, editIndexRow);
      _generalExpensesPage.EnterCost(editEstimateLineItemData.Cost, editIndexRow);
      _generalExpensesPage.EnterTax(editEstimateLineItemData.Tax, editIndexRow);
      _generalExpensesPage.EnterOverhead(editEstimateLineItemData.Overhead, editIndexRow);
      _generalExpensesPage.EnterMarkup(editEstimateLineItemData.Markup, editIndexRow);
    }
  }
}
