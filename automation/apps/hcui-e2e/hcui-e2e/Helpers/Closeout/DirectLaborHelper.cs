using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Xunit;

namespace hcui_e2e.Helpers.Closeout
{
  public class DirectLaborHelper
  {
    private DirectLaborPage _directLaborPage;
    private CloseoutPage _closeoutPage;
    private WaitHelper _waitHelper;
    private ProjectHelper _projectHelper;
    private int addIndexRow;

    public DirectLaborHelper(DirectLaborPage directLaborPage, WaitHelper waitHelper, CloseoutPage closeoutPage, ProjectHelper projectHelper)
    {
      _directLaborPage = directLaborPage;
      _waitHelper = waitHelper;
      _closeoutPage = closeoutPage;
      _projectHelper = projectHelper;
    }
    public void AddAverageCrewRate(CloseoutLineItemData averageCrewRateData)
    {
      _waitHelper.PowerNap("large");
      _directLaborPage.WaitUntilDirectLaborContentIsVisible();
      _waitHelper.PowerNap("medium");
      _directLaborPage.EnterCost(averageCrewRateData.Cost);
      _directLaborPage.EnterBurden(averageCrewRateData.Burden);
      _directLaborPage.EnterFringe(averageCrewRateData.Fringe);
      _waitHelper.PowerNap("large");
    }
    public void AddCalculatedCrewRate(CloseoutLineItemData calculatedCrewRateData)
    {
      _waitHelper.PowerNap("large");
      _directLaborPage.WaitUntilDirectLaborContentIsVisible();
      _directLaborPage.EnterDescription(calculatedCrewRateData.Description);
      _directLaborPage.EnterQuantity(calculatedCrewRateData.Quantity, addIndexRow);
      _directLaborPage.EnterCost(calculatedCrewRateData.Cost, addIndexRow);
      _directLaborPage.EnterBurden(calculatedCrewRateData.Burden, addIndexRow);
      _directLaborPage.EnterFringe(calculatedCrewRateData.Fringe, addIndexRow);
      _waitHelper.PowerNap("large");
    }
    public void VerifyCalculatedTotalValues(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.AvgRatePerManHour, _directLaborPage.ReturnAverageRatePerManHour());
      Assert.Equal(calculatedTotalValues.TotalHours, _directLaborPage.ReturnTotalHours());
      Assert.Equal(calculatedTotalValues.TotalLaborCost, _directLaborPage.ReturnTotalLaborCost());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      _projectHelper.DeleteAllProjects();
    }
    public void VerifyDirectLaborDetails(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.Cost, _directLaborPage.ReturnCost());
      Assert.Equal(calculatedTotalValues.Burden, _directLaborPage.ReturnBurden());
      Assert.Equal(calculatedTotalValues.Fringe, _directLaborPage.ReturnFringe());
      Assert.Equal(calculatedTotalValues.Total, _directLaborPage.ReturnTotal());
      Assert.Equal(calculatedTotalValues.AvgRatePerManHour, _directLaborPage.ReturnAverageRatePerManHour());
      _projectHelper.DeleteAllProjects();
    }
    public void StepsToSelectCalculatedCrewRateFromDropdown()
    {
      _directLaborPage.ClickRateTypeDropdown();
      _waitHelper.PowerNap("medium");
      _directLaborPage.ClickCalculatedCrewRate();
      _waitHelper.PowerNap("medium");
    }
    public void VerifyCalculatedValuesForCalculatedCrewRate(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.Cost, _directLaborPage.ReturnCost());
      Assert.Equal(calculatedTotalValues.Burden, _directLaborPage.ReturnBurden());
      Assert.Equal(calculatedTotalValues.Fringe, _directLaborPage.ReturnFringe());
      Assert.Equal(calculatedTotalValues.Quantity, _directLaborPage.ReturnQuantity());
      Assert.Equal(calculatedTotalValues.Description, _directLaborPage.ReturnDescription());
      Assert.Equal(calculatedTotalValues.AvgRatePerManHour, _directLaborPage.ReturnAverageRatePerManHour());
      Assert.Equal(calculatedTotalValues.TotalHours, _directLaborPage.ReturnTotalHours());
      Assert.Equal(calculatedTotalValues.TotalLaborCost, _directLaborPage.ReturnTotalLaborCost());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      _projectHelper.DeleteAllProjects();
    }

    public void VerifyCalculatedDirectLaborDetails(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.Cost, _directLaborPage.ReturnCost());
      Assert.Equal(calculatedTotalValues.Burden, _directLaborPage.ReturnBurden());
      Assert.Equal(calculatedTotalValues.Fringe, _directLaborPage.ReturnFringe());
      Assert.Equal(calculatedTotalValues.Quantity, _directLaborPage.ReturnQuantity());
      Assert.Equal(calculatedTotalValues.Description, _directLaborPage.ReturnDescription());
      Assert.Equal(calculatedTotalValues.Total, _directLaborPage.ReturnTotal());
      Assert.Equal(calculatedTotalValues.AvgRatePerManHour, _directLaborPage.ReturnAverageRatePerManHour());
      _projectHelper.DeleteAllProjects();
    }
  }
}
