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
  }
}
