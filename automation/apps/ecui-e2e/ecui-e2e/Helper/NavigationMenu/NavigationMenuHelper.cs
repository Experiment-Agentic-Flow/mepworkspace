using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.NavigationMenu;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.NavigationMenu
{
  public class NavigationMenuHelper
  {
    private NavigationMenuPage _navigationMenuPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public NavigationMenuHelper(NavigationMenuPage navigationMenuPage, SpinnerContainerPage spinnerContainerPage)
    {
      _navigationMenuPage = navigationMenuPage;
      _spinnerContainerPage = spinnerContainerPage;
    }

    public void ClickCostLibrariesLink()
    {
      _navigationMenuPage.ClickCostLibrariesLink();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public void ClickEstimatesLink()
    {
      _navigationMenuPage.ClickEstimatesLink();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public void ClickProjectsLink()
    {
      _navigationMenuPage.ClickProjectsLink();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }
  }
}
