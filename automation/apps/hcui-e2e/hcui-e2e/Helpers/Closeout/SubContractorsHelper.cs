using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Xunit;

namespace hcui_e2e.Helpers.Closeout
{
  public class SubContractorsHelper
  {
    private SubContractorsPage _subContractorsPage;
    private CloseoutPage _closeoutPage;
    private WaitHelper _waitHelper;
    private ProjectHelper _projectHelper;
    public SubContractorsHelper(SubContractorsPage subContractorsPage, WaitHelper waitHelper, CloseoutPage closeoutPage, ProjectHelper projectHelper)
    {
      _subContractorsPage = subContractorsPage;
      _waitHelper = waitHelper;
      _closeoutPage = closeoutPage;
      _projectHelper = projectHelper;
    }
    public void AddSubContractorsGroup(CloseoutLineItemData subContractorsGroupData)
    {
      _subContractorsPage.ClickSubContractorGroupButton();
      _subContractorsPage.WaitUntilSubContractorGroupContentIsVisible();
      _waitHelper.PowerNap("large");
      _subContractorsPage.ClickEditSubContractorGroupIcon();
      _subContractorsPage.EnterSubContractorGroupName(subContractorsGroupData.SubContractorGroup);
    }
    public void AddQuote(CloseoutLineItemData subContractorsGroupData)
    {
      _waitHelper.PowerNap("large");
      _subContractorsPage.ClickAddQuoteButton();
      _subContractorsPage.WaitUntilSubContractorQuoteContentIsVisible();
      _waitHelper.PowerNap("large");
      _subContractorsPage.EnterSubContractorQuoteName(subContractorsGroupData.SubContractorName);
    }
    public void EnterAndUseQuoteValues(CloseoutLineItemData subContractorsGroupData)
    {
      _waitHelper.PowerNap("large");
      _subContractorsPage.EnterLumpSum(subContractorsGroupData.Lumpsum);
      _subContractorsPage.EnterTax(subContractorsGroupData.Tax);
      _subContractorsPage.EnterOverhead(subContractorsGroupData.Overhead);
      _subContractorsPage.EnterMarkup(subContractorsGroupData.Markup);
      _waitHelper.PowerNap("large");
      _subContractorsPage.ClickUseQuoteLink();
      _waitHelper.PowerNap("large");
    }
    public void DeleteQuote()
    {
      _subContractorsPage.MoveToSubContratorQuoteNameLink();
      _subContractorsPage.ClickDeleteSubContractorQuoteIcon();
      _waitHelper.PowerNap("large");
    }
    public void DeleteSubContractorGroup()
    {
      _subContractorsPage.ClickDeleteSubContractorGroupIcon();
      _waitHelper.PowerNap("large");
    }
    public void VerifyCalculatedTotalValues(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.TotalCostSubgroup, _subContractorsPage.ReturnSubGroupTotalCost());
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _closeoutPage.ReturnProjectTotal());
      _projectHelper.DeleteAllProjects();
    }
    public void VerifySubcontractorValues(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("xlarge");
      Assert.Equal(calculatedTotalValues.SubContractorGroup, _subContractorsPage.ReturnSubContractorGroup());
      Assert.Equal(calculatedTotalValues.SubContractorName, _subContractorsPage.ReturnSubContractorName());
      Assert.Equal(calculatedTotalValues.Tax, _subContractorsPage.ReturnTax(0));
      Assert.Equal(calculatedTotalValues.Overhead, _subContractorsPage.ReturnOverhead(0));
      Assert.Equal(calculatedTotalValues.Markup, _subContractorsPage.ReturnMarkup(0));
      Assert.Equal(calculatedTotalValues.Lumpsum, _subContractorsPage.ReturnLumpsum(0));
      Assert.Equal(calculatedTotalValues.TotalLaborHours, _closeoutPage.ReturnTotalLaborHours());
      Assert.Equal(calculatedTotalValues.ProjectTotal, _subContractorsPage.ReturnSubGroupTotalCost());
    }
  }
}
