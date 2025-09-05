using ecui_e2e.Pages.Common;
using MEP.automation.navigation.Pages;

namespace ecui_e2e.Helper.NavigationMenu
{
  public class NavigationMenuHelper
  {
    private NavigationPanelPage _navigationPanelPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public NavigationMenuHelper(NavigationPanelPage navigationPanelPage, SpinnerContainerPage spinnerContainerPage)
    {
      _navigationPanelPage = navigationPanelPage;
      _spinnerContainerPage = spinnerContainerPage;
    }

    public void ClickCostLibrariesLink()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _navigationPanelPage.ClickCostLibrariesLink();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public void ClickEstimatesLink()
    {
      _navigationPanelPage.ClickEstimatesLink();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public void ClickProjectsLink()
    {
      _navigationPanelPage.ClickProjectsLink();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }
  }
}
