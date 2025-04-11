using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;
using MEP.automation.core.Helpers;

namespace ecui_e2e.Helper.Estimates
{
  public class CreateEstimateHelper
  {
    private CreateEstimatePage _createEstimatePage;
    private SpinnerContainerPage _spinnerContainerPage;
    private NavigationMenuHelper _navigationMenuHelper;
    private EstimatesPage _estimatesPage;
    private WaitHelper _waitHelper;

    public CreateEstimateHelper(CreateEstimatePage createEstimatePage, SpinnerContainerPage spinnerContainerPage,
      NavigationMenuHelper navigationMenuHelper, EstimatesPage estimatesPage, WaitHelper waitHelper)
    {
      _createEstimatePage = createEstimatePage;
      _spinnerContainerPage = spinnerContainerPage;
      _navigationMenuHelper = navigationMenuHelper;
      _estimatesPage = estimatesPage;
      _waitHelper = waitHelper;
    }

    public void ClickCreateButton()
    {
      _createEstimatePage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }
    public void CreateAnEstimate(string name)
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _createEstimatePage.EditEstimateName(name);
      _createEstimatePage.ClickCreateButton();
    }
    public void DeleteEstimate()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _navigationMenuHelper.ClickEstimatesLink();
      _estimatesPage.ClickDeleteEstimateButton();
      _waitHelper.PowerNap("large");
    }
  }
}
