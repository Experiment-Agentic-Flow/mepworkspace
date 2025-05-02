using ecui_e2e.Helper.Estimates;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.Estimates
{
  [Binding]
  public class EstimateCreationSteps
  {
    private ApplicationHeaderPage _applicationHeaderPage;
    private CreateEstimateHelper _createEstimateHelper;
    private EstimatesPage _estimatesPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public EstimateCreationSteps(ApplicationHeaderPage applicationHeaderPage, CreateEstimateHelper createEstimateHelper,
           EstimatesPage estimatesPage, SpinnerContainerPage spinnerContainerPage)
    {
      _applicationHeaderPage = applicationHeaderPage;
      _createEstimateHelper = createEstimateHelper;
      _estimatesPage = estimatesPage;
      _spinnerContainerPage = spinnerContainerPage;
    }

    [When(@"the admin enters an estimate name")]
    public void WhenTheAdminEntersAnEstimateName()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _estimatesPage.ClickCreateEstimateButton();
      _createEstimateHelper.CreateAnEstimate();
    }

    [Then(@"an estimate is created")]
    public void ThenAnEstimateIsCreated()
    {
      Assert.Equal("Test Estimate", _applicationHeaderPage.GetHeaderTitle());
      //_createEstimateHelper.DeleteAllEstimates();
    }
  }
}
