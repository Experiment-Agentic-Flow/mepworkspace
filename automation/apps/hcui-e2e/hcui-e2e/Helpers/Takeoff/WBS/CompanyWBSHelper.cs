using hcui_e2e.Pages.WBS;

namespace hcui_e2e.Helpers.Takeoff.WBS
{
  public class CompanyWBSHelper
  {
    private CompanyWBSPage _companyWBSPage;
 

    public CompanyWBSHelper(CompanyWBSPage companyWBSPage)
    {
       _companyWBSPage = companyWBSPage;
    }
    public void AddWBSTag(string tagName)
    {
      _companyWBSPage.ClickCategory();
      _companyWBSPage.ClickCreateTagButton();
      _companyWBSPage.EnterTagName(tagName);
    }
    public void DeleteWBSTag(string tagName)
    {
      _companyWBSPage.ClickOnWBSTagName(tagName);
      _companyWBSPage.ClickDeleteTagIcon();
      _companyWBSPage.ClickYesDeleteTagButton();
    }
  }
}
