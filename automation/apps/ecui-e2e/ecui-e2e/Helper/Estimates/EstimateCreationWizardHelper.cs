using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;

namespace ecui_e2e.Helper.Estimates
{
  public class EstimateCreationWizardHelper
  {
    private EstimateCreationWizardPage _estimateCreationWizardPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public EstimateCreationWizardHelper(EstimateCreationWizardPage estimateCreationWizardPage, SpinnerContainerPage spinnerContainerPage)
    {
      _estimateCreationWizardPage = estimateCreationWizardPage;
      _spinnerContainerPage = spinnerContainerPage;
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
  }
}
