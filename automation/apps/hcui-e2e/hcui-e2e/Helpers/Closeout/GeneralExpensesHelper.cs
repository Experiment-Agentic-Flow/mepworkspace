using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;
using Xunit;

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
      _waitHelper.PowerNap("large");
      _generalExpensesPage.EnterDescription(addEstimateLineItemData.GeneralExpense);
      _generalExpensesPage.EnterQuantity(addEstimateLineItemData.Quantity, addIndexRow);
      _generalExpensesPage.EnterCost(addEstimateLineItemData.Cost, addIndexRow);
      _generalExpensesPage.EnterTax(addEstimateLineItemData.Tax, addIndexRow);
      _generalExpensesPage.EnterOverhead(addEstimateLineItemData.Overhead, addIndexRow);
      _generalExpensesPage.EnterMarkup(addEstimateLineItemData.Markup, addIndexRow);
      _waitHelper.PowerNap("xlarge");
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
    public void VerifyGeneralExpensesValues(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.GeneralExpense, _generalExpensesPage.ReturnDescription(2));
      Assert.Equal(calculatedTotalValues.Quantity, _generalExpensesPage.ReturnQuantity(2));
      Assert.Equal(calculatedTotalValues.Cost, _generalExpensesPage.ReturnCost(2));
      Assert.Equal(calculatedTotalValues.Tax, _generalExpensesPage.ReturnTax(2));
      Assert.Equal(calculatedTotalValues.Overhead, _generalExpensesPage.ReturnOverhead(2));
      Assert.Equal(calculatedTotalValues.Markup, _generalExpensesPage.ReturnMarkup(2));
      Assert.Equal(calculatedTotalValues.InitialCostInFooter, _generalExpensesPage.ReturnInitialGeneralExpensesCostInFooter());
      Assert.Equal(calculatedTotalValues.TotalCostInFooter, _generalExpensesPage.ReturnGeneralExpensesTotalCostInFooter());
    }
  }
}
