using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;
using MEP.automation.core.Helpers;

namespace ecui_e2e.Helper.Estimates
{
  public class EstimateCreationWizardHelper
  {
    private EstimateCreationWizardPage _estimateCreationWizardPage;
    private SpinnerContainerPage _spinnerContainerPage;
    private NavigationMenuHelper _navigationMenuHelper;
    private EstimatesPage _estimatesPage;
    private WaitHelper _waitHelper;

    public EstimateCreationWizardHelper(EstimateCreationWizardPage estimateCreationWizardPage, SpinnerContainerPage spinnerContainerPage,
      NavigationMenuHelper navigationMenuHelper, EstimatesPage estimatesPage, WaitHelper waitHelper)
    {
      _estimateCreationWizardPage = estimateCreationWizardPage;
      _spinnerContainerPage = spinnerContainerPage;
      _navigationMenuHelper = navigationMenuHelper;
      _estimatesPage = estimatesPage;
      _waitHelper = waitHelper;
    }

    public void ClickCreateButton()
    {
      _estimateCreationWizardPage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }
    public void CreateEstimate(string name)
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _estimateCreationWizardPage.EditEstimateName(name);
      _estimateCreationWizardPage.ClickCreateButton();
    }
    public void DeleteEstimate()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _navigationMenuHelper.ClickEstimatesLink();
      _estimatesPage.ClickDeleteEstimateButton();
      
    }
  }
}
