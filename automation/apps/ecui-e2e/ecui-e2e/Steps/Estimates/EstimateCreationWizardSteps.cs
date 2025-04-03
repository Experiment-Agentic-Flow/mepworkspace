using ecui_e2e.Helper.Estimates;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.Estimates
{
  [Binding]
  public class EstimateCreationWizardStep
  {
    private EstimateCreationWizardHelper _estimateCreationWizardHelper;
    private ApplicationHeaderPage _applicationHeaderPage;
    private EstimatesPage _estimatesPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public EstimateCreationWizardStep(EstimateCreationWizardHelper estimateCreationWizardHelper,
           ApplicationHeaderPage applicationHeaderPage,
           EstimatesPage estimatesPage, SpinnerContainerPage spinnerContainerPage)
    {
      _estimateCreationWizardHelper = estimateCreationWizardHelper;
      _applicationHeaderPage = applicationHeaderPage;
      _estimatesPage = estimatesPage;
      _spinnerContainerPage = spinnerContainerPage;
    }

    [When(@"the admin enters a Test Estimate")]
    public void WhenTheAdminEntersATestEstimate()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _estimatesPage.ClickCreateEstimateButton();
      _estimateCreationWizardHelper.CreateEstimate("Test Estimate");
    }

    [Then(@"an estimate is created")]
    public void ThenAnEstimateIsCreated()
    {
      Assert.Equal("Test Estimate", _applicationHeaderPage.GetHeaderTitle());
      _estimateCreationWizardHelper.DeleteEstimate();
    }
  }
}
