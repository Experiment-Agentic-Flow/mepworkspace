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
    public void AddIndirectLabor(CloseoutLineItemData indirectLaborData,int index)
    {
      _waitHelper.PowerNap("large");
      _indirectLaborPage.WaitUntilIndirectLaborContentIsVisible();
      _indirectLaborPage.ClickAddIndirectLaborButton();
      _indirectLaborPage.EnterDescription(indirectLaborData.Description);
      _indirectLaborPage.EnterHours(indirectLaborData.Hours, index);
      _indirectLaborPage.EnterCost(indirectLaborData.Cost, index);
      _indirectLaborPage.EnterBurden(indirectLaborData.Burden, index);
      _indirectLaborPage.EnterFringe(indirectLaborData.Fringe, index);
      _waitHelper.PowerNap("large");
    }
    public void EditIndirectLabor(CloseoutLineItemData indirectLaborData,int index)
    {
      _waitHelper.PowerNap("large");
      _indirectLaborPage.EditDescription(indirectLaborData.Description, index);
      _indirectLaborPage.EnterHours(indirectLaborData.Hours, index);
      _indirectLaborPage.EnterCost(indirectLaborData.Cost, index);
      _indirectLaborPage.EnterBurden(indirectLaborData.Burden, index);
      _indirectLaborPage.EnterFringe(indirectLaborData.Fringe, index);
      _waitHelper.PowerNap("large");
    }
    public void DeleteIndirectLabor(int index)
    {
      _indirectLaborPage.ClickDeleteIndirectLaborIcon(index);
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
    public void VerifyIndirectLaborValues(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.Hours, _indirectLaborPage.ReturnHours(3));
      Assert.Equal(calculatedTotalValues.Cost, _indirectLaborPage.ReturnCost(3));
      Assert.Equal(calculatedTotalValues.Burden, _indirectLaborPage.ReturnBurden(3));
      Assert.Equal(calculatedTotalValues.Fringe, _indirectLaborPage.ReturnFringe(3));
      Assert.Equal(calculatedTotalValues.HourlyCost, _indirectLaborPage.ReturnHourlyCost());
      Assert.Equal(calculatedTotalValues.Total, _indirectLaborPage.ReturnTotal(3)); ;
      Assert.Equal(calculatedTotalValues.TotalIndirectLaborHours, _indirectLaborPage.ReturnTotalIndirectLaborHours());
      Assert.Equal(calculatedTotalValues.TotalIndirectLaborCost, _indirectLaborPage.ReturnTotalIndirectLaborCost());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      _projectHelper.DeleteAllProjects();
    }
  }
}

