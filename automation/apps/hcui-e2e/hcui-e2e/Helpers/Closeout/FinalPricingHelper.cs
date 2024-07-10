using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Xunit;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class FinalPricingHelper
  {
    private BreakdownFactoringHelper _breakdownFactoringHelper;
    private BreakdownFactoringPage _breakdownFactoringPage;
    private CloseoutPage _closeoutPage;
    private DirectLaborHelper _directLaborHelper;
    private DirectLaborPage _directLaborPage;
    private FinalPricingPage _finalPricingPage;
    private IndirectLaborHelper _indirectLaborHelper;
    private IndirectLaborPage _indirectLaborPage;
    private LaborPage _laborPage;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private WaitHelper _waitHelper;

    public FinalPricingHelper(
      BreakdownFactoringHelper breakdownFactoringHelper, BreakdownFactoringPage breakdownFactoringPage, IndirectLaborHelper indirectLaborHelper, IndirectLaborPage indirectLaborPage,
      CloseoutPage closeoutPage, WaitHelper waitHelper, ProjectHelper projectHelper, FinalPricingPage finalPricingPage,
      NavigationMenuPage navigationMenuPage, LaborPage laborPage, DirectLaborHelper directLaborHelper, DirectLaborPage directLaborPage)
    {
      _breakdownFactoringHelper = breakdownFactoringHelper;
      _breakdownFactoringPage = breakdownFactoringPage;
      _closeoutPage = closeoutPage;
      _directLaborHelper = directLaborHelper;
      _directLaborPage = directLaborPage;
      _finalPricingPage = finalPricingPage;
      _indirectLaborHelper = indirectLaborHelper;
      _indirectLaborPage = indirectLaborPage;
      _laborPage = laborPage;
      _navigationMenuPage = navigationMenuPage;
      _projectHelper = projectHelper;
      _waitHelper = waitHelper;
    }

    public void GeneralExpensesAdjustment(CloseoutLineItemData addGeneralExpensesAdjustmentData)
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(addGeneralExpensesAdjustmentData.GeneralExpense, _finalPricingPage.ReturnTotalGeneralExpenseAfterAdjustment());
      Assert.Equal(addGeneralExpensesAdjustmentData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(addGeneralExpensesAdjustmentData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }

    public void RentalEquipmentAdjustment(CloseoutLineItemData addRentalEquipmentAdjustmentData)
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(addRentalEquipmentAdjustmentData.Cost, _finalPricingPage.ReturnTotalRentalEquipmentAfterAdjustment());
      Assert.Equal(addRentalEquipmentAdjustmentData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(addRentalEquipmentAdjustmentData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }

    public void SubcontractorsAdjustment(CloseoutLineItemData addSubcontractorsAdjustmentData)
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(addSubcontractorsAdjustmentData.Cost, _finalPricingPage.ReturnTotalSubcontractorsAfterAdjustment());
      Assert.Equal(addSubcontractorsAdjustmentData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(addSubcontractorsAdjustmentData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }

    public void MaterialCalculations(CloseoutLineItemData materialData)
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(materialData.MaterialSubTotal, _finalPricingPage.ReturnSubTotalForMaterial());
      Assert.Equal(materialData.MaterialTotal, _finalPricingPage.ReturnTotalForMaterial());
      Assert.Equal(materialData.PricedItemsTotalCost, _finalPricingPage.ReturnTotalCostForPricedItems());
      Assert.Equal(materialData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(materialData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }

    public void AddLaborDetails(CloseoutLineItemData directLaborData, CloseoutLineItemData breakdownFactoringData, CloseoutLineItemData indirectLaborData)
    {
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickDirectLabor();
      _directLaborHelper.AddAverageCrewRate(directLaborData);
      _directLaborPage.ClickBackToLaborLink();
      _laborPage.ClickBreakdownFactoring();
      _breakdownFactoringHelper.EditGlobalFactor(breakdownFactoringData);
      _breakdownFactoringPage.ClickBackToLaborLink();
      _laborPage.ClickIndirectLabor();
      _indirectLaborHelper.AddIndirectLabor(indirectLaborData, 0);
      _indirectLaborPage.ClickBackToLaborLink();
      _waitHelper.PowerNap("large");
    }

    public void LaborCalculations(CloseoutLineItemData laborData)
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(laborData.LaborSubTotal, _finalPricingPage.ReturnSubTotalForLabor());
      Assert.Equal(laborData.LaborTotal, _finalPricingPage.ReturnTotalForLabor());
      Assert.Equal(laborData.DirectLaborTotalCost, _finalPricingPage.ReturnTotalCostForDirectLabor());
      Assert.Equal(laborData.BreakdownFactoringTotalCost, _finalPricingPage.ReturnTotalCostForBreakdownFactoring());
      Assert.Equal(laborData.IndirectLaborTotalCost, _finalPricingPage.ReturnTotalCostForInDirectLabor());
      Assert.Equal(laborData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(laborData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }
  }
}
