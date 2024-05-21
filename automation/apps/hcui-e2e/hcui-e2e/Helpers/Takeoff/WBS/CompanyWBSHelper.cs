using hcui_e2e.Pages.WBS;
using MEP.automation.core.Helpers;

namespace hcui_e2e.Helpers.Takeoff.WBS
{
  public class CompanyWBSHelper
  {
    private CompanyWBSPage _companyWBSPage;
    private WaitHelper _waitHelper;

    public CompanyWBSHelper(CompanyWBSPage companyWBSPage,WaitHelper waitHelper)
    {
      _companyWBSPage = companyWBSPage;
      _waitHelper= waitHelper;
    }
    public void AddWBSTag(string tagName)
    {
      _companyWBSPage.ClickCategory();
      _companyWBSPage.ClickCreateTagButton();
      _companyWBSPage.EnterTagName(tagName);
      _waitHelper.PowerNap("large");
    }
    public void DeleteWBSTag(string tagName)
    {
      _companyWBSPage.ClickOnWBSTagName(tagName);
      _companyWBSPage.ClickDeleteTagIcon();
      _companyWBSPage.ClickYesDeleteTagButton();
      _waitHelper.PowerNap("large");
    }
  }
}
