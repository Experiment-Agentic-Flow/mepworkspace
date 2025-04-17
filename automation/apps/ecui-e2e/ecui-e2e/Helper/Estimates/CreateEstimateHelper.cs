using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;
using MEP.automation.core.Helpers;

namespace ecui_e2e.Helper.Estimates
{
  public class CreateEstimateHelper
  {
    private CreateEstimatePage _createEstimatePage;
    private EstimatesPage _estimatesPage;
    private NavigationMenuHelper _navigationMenuHelper;
    private SpinnerContainerPage _spinnerContainerPage;
    private WaitHelper _waitHelper;

    public CreateEstimateHelper(CreateEstimatePage createEstimatePage, EstimatesPage estimatesPage,
      NavigationMenuHelper navigationMenuHelper, SpinnerContainerPage spinnerContainerPage, WaitHelper waitHelper)
    {
      _createEstimatePage = createEstimatePage;
      _estimatesPage = estimatesPage;
      _navigationMenuHelper = navigationMenuHelper;
      _spinnerContainerPage = spinnerContainerPage;
      _waitHelper = waitHelper;
    }
    public void CreateAnEstimate()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _createEstimatePage.ClickOnEstimateDefaultName();
      _createEstimatePage.ClearEstimateDefaultName();
      _waitHelper.PowerNap("small");
      _createEstimatePage.SendKeysEstimateName("Test Estimate");
      _createEstimatePage.ClickCreateButton();
    }

    public void DeleteAllEstimates()
    {
      _navigationMenuHelper.ClickEstimatesLink();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      int numberOfEstimates = _estimatesPage.ReturnNumberOfEstimates();
      for (int i = 0; i < numberOfEstimates; i++)
      {
        try
        {
          _estimatesPage.ClickModalMoreButton();
          _estimatesPage.ClickMoreDeleteButton();
          _estimatesPage.InputDeleteConfirmButton("Delete");
          _estimatesPage.ClickDeleteButton();
          _waitHelper.PowerNap("large");
          i--;
          numberOfEstimates--;
        }
        catch
        {
          continue;
        }
      }
    }
  }
}
