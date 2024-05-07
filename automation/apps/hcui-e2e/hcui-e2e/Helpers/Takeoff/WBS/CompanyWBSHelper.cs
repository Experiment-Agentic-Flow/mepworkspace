using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.WBS;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace hcui_e2e.Helpers.Takeoff.WBS
{
  public class CompanyWBSHelper
  {
    private CompanyWBSPage _companyWBSPage;
    private WaitHelper _waitHelper;
    private ProjectHelper _projectHelper;

    public CompanyWBSHelper(CompanyWBSPage companyWBSPage, WaitHelper waitHelper, ProjectHelper projectHelper)
    {
       _companyWBSPage = companyWBSPage;
      _waitHelper = waitHelper;
      _projectHelper = projectHelper;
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
