using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Xunit;

namespace hcui_e2e.Helpers.Closeout
{
  public class BreakdownFactoringHelper
  {
    private BreakdownFactoringPage _breakdownFactoringPage;
    private CloseoutPage _closeoutPage;
    private WaitHelper _waitHelper;
    private ProjectHelper _projectHelper;

    public BreakdownFactoringHelper(BreakdownFactoringPage breakdownFactoringPage, WaitHelper waitHelper, CloseoutPage closeoutPage, ProjectHelper projectHelper)
    {
      _breakdownFactoringPage = breakdownFactoringPage;
      _waitHelper = waitHelper;
      _closeoutPage = closeoutPage;
      _projectHelper = projectHelper;
    }
    public void EditGlobalFactor(CloseoutLineItemData breakdownFactoringData)
    {
      _waitHelper.PowerNap("large");
      _breakdownFactoringPage.WaitUntilBreakdownFactoringContentIsVisible();
      _breakdownFactoringPage.EnterGlobalFactor(breakdownFactoringData.GlobalFactor);
      _waitHelper.PowerNap("large");
    }
    public void AddaBreakdown(string breakdownName)
    {
      _waitHelper.PowerNap("large");
      _breakdownFactoringPage.ClickAddaBreakdownButton();
      _breakdownFactoringPage.SelectBreakdown(breakdownName);
      _waitHelper.PowerNap("large");
    }
    public void VerifyCalculatedTotalValues(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.GlobalAdjHours, _breakdownFactoringPage.ReturnGlobalAdjHours());
      Assert.Equal(calculatedTotalValues.UnfactoredLaborHours, _breakdownFactoringPage.ReturnUnFactoredLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborFactor, _breakdownFactoringPage.ReturnTotalLaborFactor());
      Assert.Equal(calculatedTotalValues.TotalLaborHoursFactoringFooter, _breakdownFactoringPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      _projectHelper.DeleteAllProjects();
    }
    public void VerifyCalculatedTotalValuesForDrawingBreakdown(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.Drawing, _breakdownFactoringPage.ReturnDrawing());
      Assert.Equal(calculatedTotalValues.DrawingFactor, _breakdownFactoringPage.ReturnFactor());
      Assert.Equal(calculatedTotalValues.DrawingAdjHours, _breakdownFactoringPage.ReturnAdjHours());
      Assert.Equal(calculatedTotalValues.GlobalAdjHoursInDrawingBreakdown, _breakdownFactoringPage.ReturnGlobalAdjHoursInDrawingBreakdown());
      Assert.Equal(calculatedTotalValues.TotalDrawingHours, _breakdownFactoringPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.UnfactoredLaborHours, _breakdownFactoringPage.ReturnUnFactoredLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborFactor, _breakdownFactoringPage.ReturnTotalLaborFactor());
      Assert.Equal(calculatedTotalValues.TotalLaborHoursFactoringFooter, _breakdownFactoringPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      _projectHelper.DeleteAllProjects();
    }
    public void EditDrawingFactor(CloseoutLineItemData breakdownFactoringData)
    {
      _waitHelper.PowerNap("large");
      _breakdownFactoringPage.WaitUntilDrawingBreakdownContentIsVisible();
      _breakdownFactoringPage.EnterDrawingFactor(breakdownFactoringData.DrawingFactor);
      _waitHelper.PowerNap("large");
    }
    public void DeleteBreakdown()
    {
      _waitHelper.PowerNap("large");
      _breakdownFactoringPage.ClickDeleteBreakdownIcon();
      _breakdownFactoringPage.ClickRemoveBreakdownButton();
    }
    public void VerifyGlobalFactorValue(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.GlobalFactor, _breakdownFactoringPage.ReturnGlobalFactor());
      _projectHelper.DeleteAllProjects();
    }

    public void VerifyCalculatedTotalValuesForAreaBreakdown(string workBreakdown, CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(workBreakdown, _breakdownFactoringPage.ReturnWorkBreakdown());
      Assert.Equal(calculatedTotalValues.WorkBreakdownFactor, _breakdownFactoringPage.ReturnFactor());
      Assert.Equal(calculatedTotalValues.WorkBreakdownAdjHours, _breakdownFactoringPage.ReturnAdjHours());
      Assert.Equal(calculatedTotalValues.GlobalAdjHoursInWorkBreakdown, _breakdownFactoringPage.ReturnWorkBreakdownGlobalAdjHours());
      Assert.Equal(calculatedTotalValues.TotalWorkBreakdownHours, _breakdownFactoringPage.ReturnTotalWorkBreakdownHours());
      Assert.Equal(calculatedTotalValues.UnfactoredLaborHours, _breakdownFactoringPage.ReturnUnFactoredLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborFactor, _breakdownFactoringPage.ReturnTotalLaborFactor());
      Assert.Equal(calculatedTotalValues.TotalLaborHoursFactoringFooter, _breakdownFactoringPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      _projectHelper.DeleteAllProjects();
    }

    public void EditWorkBreakdownFactor(CloseoutLineItemData breakdownFactoringData)
    {
      _waitHelper.PowerNap("large");
      _breakdownFactoringPage.WaitUntilWorkBreakdownContentIsVisible();
      _breakdownFactoringPage.EnterWorkBreakdownFactor(breakdownFactoringData.WorkBreakdownFactor);
      _waitHelper.PowerNap("large");
    }

    public void VerifyUpdatedValuesForAreaBreakdown(string workBreakdown, CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(workBreakdown, _breakdownFactoringPage.ReturnWorkBreakdown());
      Assert.Equal(calculatedTotalValues.WorkBreakdownFactor, _breakdownFactoringPage.ReturnFactor());
      Assert.Equal(calculatedTotalValues.WorkBreakdownAdjHours, _breakdownFactoringPage.ReturnAdjHours());
      Assert.Equal(calculatedTotalValues.GlobalAdjHoursInWorkBreakdown, _breakdownFactoringPage.ReturnWorkBreakdownGlobalAdjHours());
      Assert.Equal(calculatedTotalValues.TotalWorkBreakdownHours, _breakdownFactoringPage.ReturnTotalWorkBreakdownHours());
      Assert.Equal(calculatedTotalValues.UnfactoredLaborHours, _breakdownFactoringPage.ReturnUnFactoredLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborFactor, _breakdownFactoringPage.ReturnTotalLaborFactor());
      Assert.Equal(calculatedTotalValues.TotalLaborHoursFactoringFooter, _breakdownFactoringPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
    }

    public void VerifyUpdatedValuesAfterDeletingAreaBreakdown(string workBreakdown, CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.UnfactoredLaborHours, _breakdownFactoringPage.ReturnUnFactoredLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborFactor, _breakdownFactoringPage.ReturnTotalLaborFactor());
      Assert.Equal(calculatedTotalValues.TotalLaborHoursFactoringFooter, _breakdownFactoringPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
    }
  }
}
