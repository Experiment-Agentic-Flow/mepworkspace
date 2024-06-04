using hcui_e2e.Pages.WBS;
using MEP.automation.core.Helpers;

namespace hcui_e2e.Helpers.Takeoff.WBS
{
  public class EstimateWBSHelper
  {
    private WBSPage _wbsPage;
    private WaitHelper _waitHelper;

    public EstimateWBSHelper(WBSPage wbsPage,WaitHelper waitHelper)
    {
      _wbsPage = wbsPage;
      _waitHelper= waitHelper;
    }
    public void AddWBSTag(string tagName)
    {
      _wbsPage.ClickCategory();
      _wbsPage.ClickCreateTagButton();
      _wbsPage.EnterTagName(tagName);
      _waitHelper.PowerNap("large");
    }
    public void DeleteWBSTag(string tagName)
    {
      _wbsPage.ClickOnWBSTagName(tagName);
      _wbsPage.ClickDeleteTagIcon();
      _wbsPage.ClickYesDeleteTagButton();
      _waitHelper.PowerNap("large");
    }
  }
}
