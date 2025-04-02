using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;

namespace ecui_e2e.Helper.Estimates
{
  public class EstimateCreationWizardHelper
  {
    private EstimateCreationWizardPage _estimateCreationWizardPage;
    private SpinnerContainerPage _spinnerContainerPage;
    private EstimatesListPage _estiamatePage;
    private NavigationMenuHelper _navigationMenuHelper;

    public EstimateCreationWizardHelper(EstimateCreationWizardPage estimateCreationWizardPage,
      SpinnerContainerPage spinnerContainerPage,
      EstimatesListPage estimatesPage,
      NavigationMenuHelper navigationMenuHelper)
    {
      _estimateCreationWizardPage = estimateCreationWizardPage;
      _spinnerContainerPage = spinnerContainerPage;
      _estiamatePage = estimatesPage;
      _navigationMenuHelper = navigationMenuHelper;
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
      _navigationMenuHelper.ClickEstimatesLink();
      _estiamatePage.ClickDeleteEstimateButton();
    }
  }
}
