using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.SystemLevelTables
{
  public class WBSCreationWizardHelper
  {
    private WBSCreationWizardPage _wbsCreationWizardPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public WBSCreationWizardHelper(WBSCreationWizardPage wbsCreationWizardPage, SpinnerContainerPage spinnerContainerPage)
    {
      _wbsCreationWizardPage = wbsCreationWizardPage;
      _spinnerContainerPage = spinnerContainerPage;
    }

    public void ClickCreateButton()
    {
      _wbsCreationWizardPage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }
  }
}
