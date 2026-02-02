using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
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
    private Spinners _spinner;

    public FinalPricingHelper(
      BreakdownFactoringHelper breakdownFactoringHelper, BreakdownFactoringPage breakdownFactoringPage, IndirectLaborHelper indirectLaborHelper, IndirectLaborPage indirectLaborPage,
      CloseoutPage closeoutPage, WaitHelper waitHelper, ProjectHelper projectHelper, FinalPricingPage finalPricingPage,
      NavigationMenuPage navigationMenuPage, LaborPage laborPage, DirectLaborHelper directLaborHelper, DirectLaborPage directLaborPage, Spinners spinner)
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
      _spinner = spinner;
    }

    public void GeneralExpensesAdjustment(CloseoutLineItemData addGeneralExpensesAdjustmentData)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(addGeneralExpensesAdjustmentData.GeneralExpense, _finalPricingPage.ReturnTotalGeneralExpenseAfterAdjustment());
      Assert.Equal(addGeneralExpensesAdjustmentData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(addGeneralExpensesAdjustmentData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }

    public void RentalEquipmentAdjustment(CloseoutLineItemData addRentalEquipmentAdjustmentData)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(addRentalEquipmentAdjustmentData.Cost, _finalPricingPage.ReturnTotalRentalEquipmentAfterAdjustment());
      Assert.Equal(addRentalEquipmentAdjustmentData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(addRentalEquipmentAdjustmentData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }

    public void SubcontractorsAdjustment(CloseoutLineItemData addSubcontractorsAdjustmentData)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(addSubcontractorsAdjustmentData.Cost, _finalPricingPage.ReturnTotalSubcontractorsAfterAdjustment());
      Assert.Equal(addSubcontractorsAdjustmentData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(addSubcontractorsAdjustmentData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }

    public void MaterialCalculations(CloseoutLineItemData materialData)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(materialData.MaterialSubTotal, _finalPricingPage.ReturnSubTotalForMaterial());
      Assert.Equal(materialData.MaterialTotal, _finalPricingPage.ReturnTotalForMaterial());
      Assert.Equal(materialData.PricedItemsTotalCost, _finalPricingPage.ReturnTotalCostForPricedItems());
      Assert.Equal(materialData.ProjectTotal, _closeoutPage.ReturnProjectTotal());

      // CI/CD Issue: Consistent failure in fetching Total Labor Hours, causing flakiness.
      // Wait up to 5 seconds for the value to update before asserting.
      _waitHelper.WaitUntil(driver => _closeoutPage.ReturnTotalLaborHours() == materialData.TotalLaborHours, maxWaitMs: 5000);
      string actualLaborHours = _closeoutPage.ReturnTotalLaborHours();
      Assert.Equal(materialData.TotalLaborHours, actualLaborHours);
      _projectHelper.DeleteAllProjects();
    }

    public void AddLaborDetails(CloseoutLineItemData directLaborData, CloseoutLineItemData breakdownFactoringData, CloseoutLineItemData indirectLaborData)
    {
      _navigationMenuPage.ClickLabourLink();
      _laborPage.ClickDirectLabor();
      _directLaborHelper.AddAverageCrewRate(directLaborData);
      _directLaborPage.ClickBackToLaborLink();
      _spinner.WaitForMepBlueSpinnerToBeInvisible();
      _laborPage.ClickBreakdownFactoring();
      _breakdownFactoringHelper.EditGlobalFactor(breakdownFactoringData);
      _breakdownFactoringPage.ClickBackToLaborLink();
      _spinner.WaitForMepBlueSpinnerToBeInvisible();
      _laborPage.ClickIndirectLabor();
      _indirectLaborHelper.AddIndirectLabor(indirectLaborData, 0);
      _indirectLaborPage.ClickBackToLaborLink();
      _waitHelper.PowerNap("large");
    }

    public void LaborCalculations(CloseoutLineItemData laborData)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(laborData.LaborSubTotal, _finalPricingPage.ReturnSubTotalForLabor());
      Assert.Equal(laborData.LaborTotal, _finalPricingPage.ReturnTotalForLabor());
      Assert.Equal(laborData.DirectLaborTotalCost, _finalPricingPage.ReturnTotalCostForDirectLabor());
      Assert.Equal(laborData.BreakdownFactoringTotalCost, _finalPricingPage.ReturnTotalCostForBreakdownFactoring());
      Assert.Equal(laborData.IndirectLaborTotalCost, _finalPricingPage.ReturnTotalCostForInDirectLabor());
      Assert.Equal(laborData.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      Assert.Equal(laborData.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      _projectHelper.DeleteAllProjects();
    }

    public void AddFinalPricingDetails(CloseoutLineItemData finalPricingData)
    {
      _waitHelper.PowerNap("large");
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _waitHelper.PowerNap("large");
      _finalPricingPage.EnterTax(finalPricingData.MaterialTax, 0);
      _finalPricingPage.EnterOverhead(finalPricingData.MaterialOverhead, 0);
      _finalPricingPage.EnterMarkup(finalPricingData.MaterialMarkup, 0);
      _finalPricingPage.EnterTax(finalPricingData.LaborTax, 1);
      _finalPricingPage.EnterOverhead(finalPricingData.LaborOverhead, 1);
      _finalPricingPage.EnterMarkup(finalPricingData.LaborMarkup, 1);
      _finalPricingPage.EnterAdjustment(finalPricingData.RentalEquipmentAdjustment, 0);
      _finalPricingPage.EnterAdjustment(finalPricingData.GeneralExpensesAdjustment, 1);
      _finalPricingPage.EnterAdjustment(finalPricingData.SubContractorAdjustment, 2);
      _finalPricingPage.EnterTaxInFooter(finalPricingData.TaxInFooter);
      _finalPricingPage.EnterOverheadInFooter(finalPricingData.OverheadInFooter);
      _finalPricingPage.EnterMarkupInFooter(finalPricingData.MarkupInFooter);
      _waitHelper.PowerNap("large");
    }

    public void FinalPricingCalculations(CloseoutLineItemData finalPricingData)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(finalPricingData.MaterialTax, _finalPricingPage.ReturnTaxForMaterial());
      Assert.Equal(finalPricingData.MaterialOverhead, _finalPricingPage.ReturnOverheadForMaterial());
      Assert.Equal(finalPricingData.MaterialMarkup, _finalPricingPage.ReturnMarkupForMaterial());
      Assert.Equal(finalPricingData.LaborTax, _finalPricingPage.ReturnTaxForLabor());
      Assert.Equal(finalPricingData.LaborOverhead, _finalPricingPage.ReturnOverheadForLabor());
      Assert.Equal(finalPricingData.LaborMarkup, _finalPricingPage.ReturnMarkupForLabor());
      Assert.Equal(finalPricingData.RentalEquipmentAdjustment, _finalPricingPage.ReturnTotalRentalEquipmentAfterAdjustment());
      Assert.Equal(finalPricingData.GeneralExpensesAdjustment, _finalPricingPage.ReturnTotalGeneralExpenseAfterAdjustment());
      Assert.Equal(finalPricingData.SubContractorAdjustment, _finalPricingPage.ReturnTotalSubcontractorsAfterAdjustment());
      Assert.Equal(finalPricingData.TaxInFooter, _finalPricingPage.ReturnTaxInFooter());
      Assert.Equal(finalPricingData.OverheadInFooter, _finalPricingPage.ReturnOverheadInFooter());
      Assert.Equal(finalPricingData.MarkupInFooter, _finalPricingPage.ReturnMarkupInFooter());
      _projectHelper.DeleteAllProjects();
    }
  }
}
