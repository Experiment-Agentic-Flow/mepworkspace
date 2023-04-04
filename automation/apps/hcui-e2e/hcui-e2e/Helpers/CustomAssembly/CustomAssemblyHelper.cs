using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomAssembly;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.Takeoff;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using System.Runtime.CompilerServices;

namespace hcui_e2e.Helpers.CustomAssembly
{
  public class CustomAssemblyHelper
  {
    private AddAssemblyPage _addAssemblyPage;

    private WaitHelper _waitHelper;

    private Spinners _spinner;

    public CustomAssemblyHelper(AddAssemblyPage addAssemblyPage, Spinners spinner, WaitHelper waitHelper)
    {
      _addAssemblyPage = addAssemblyPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void AddAssemblyItem()
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("assemblies");
      _addAssemblyPage.WaitForCusomItemLinkToBeClickable();
      _addAssemblyPage.ClickCustomItemLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFirstDataRow();
      _addAssemblyPage.ClickAddCustomItem();
      _addAssemblyPage.ClickClosePanel();
    }
  }
}
