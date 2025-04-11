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
    private CreateEstimateHelper _createEstimateHelper;
    private ApplicationHeaderPage _applicationHeaderPage;
    private EstimatesPage _estimatesPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public EstimateCreationWizardStep(CreateEstimateHelper createEstimateHelper,
           ApplicationHeaderPage applicationHeaderPage,
           EstimatesPage estimatesPage, SpinnerContainerPage spinnerContainerPage)
    {
      _createEstimateHelper = createEstimateHelper;
      _applicationHeaderPage = applicationHeaderPage;
      _estimatesPage = estimatesPage;
      _spinnerContainerPage = spinnerContainerPage;
    }

    [When(@"the admin enters a ""([^""]*)""")]
    public void WhenTheAdminEntersA(string estimateName)
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _estimatesPage.ClickCreateEstimateButton();
      _createEstimateHelper.CreateAnEstimate(estimateName);
    }

    [When(@"the admin enters a Test Estimate")]
    public void WhenTheAdminEntersATestEstimate()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _estimatesPage.ClickCreateEstimateButton();
      _createEstimateHelper.CreateAnEstimate("Test Estimate");
    }

    [Then(@"an estimate is created")]
    public void ThenAnEstimateIsCreated()
    {
      Assert.Equal("Test Estimate", _applicationHeaderPage.GetHeaderTitle());
      _createEstimateHelper.DeleteEstimate();
    }
  }
}
