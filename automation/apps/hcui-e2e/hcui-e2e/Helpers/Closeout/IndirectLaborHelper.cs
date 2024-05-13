using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Xunit;

namespace hcui_e2e.Helpers.Closeout
{
  public class IndirectLaborHelper
  {
    private IndirectLaborPage _indirectLaborPage;
    private CloseoutPage _closeoutPage;
    private WaitHelper _waitHelper;
    private ProjectHelper _projectHelper;

    public IndirectLaborHelper(IndirectLaborPage indirectLaborPage, WaitHelper waitHelper, CloseoutPage closeoutPage, ProjectHelper projectHelper)
    {
      _indirectLaborPage = indirectLaborPage;
      _waitHelper = waitHelper;
      _closeoutPage = closeoutPage;
      _projectHelper = projectHelper;
    }
    public void AddIndirectLabor(CloseoutLineItemData indirectLaborData)
    {
      _waitHelper.PowerNap("large");
      _indirectLaborPage.WaitUntilIndirectLaborContentIsVisible();
      _indirectLaborPage.EnterDescription(indirectLaborData.Description);
      _indirectLaborPage.EnterHours(indirectLaborData.Hours);
      _indirectLaborPage.EnterCost(indirectLaborData.Cost);
      _indirectLaborPage.EnterBurden(indirectLaborData.Burden);
      _indirectLaborPage.EnterFringe(indirectLaborData.Fringe);
      _waitHelper.PowerNap("large");
    }
    public void VerifyCalculatedTotalValues(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.HourlyCost, _indirectLaborPage.ReturnHourlyCost());
      Assert.Equal(calculatedTotalValues.TotalIndirectLaborHours, _indirectLaborPage.ReturnTotalIndirectLaborHours());
      Assert.Equal(calculatedTotalValues.TotalIndirectLaborCost, _indirectLaborPage.ReturnTotalIndirectLaborCost());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      _projectHelper.DeleteAllProjects();
    }
  }
}

