using hcui_e2e.Helpers.Estimates;
using TechTalk.SpecFlow;

namespace hcui_e2e.Features.Estimate
{
  [Binding]
  public class EstimateWithCreateNewProjectSteps
  {
    private EstimateHelper _estimateHelper;

    public EstimateWithCreateNewProjectSteps(EstimateHelper estimateHelper)
    {
      _estimateHelper = estimateHelper;
    }

    [When(@"the estimator creates an estimate by selecting a new project")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectProjectAsCreateNewProjectAndClickOnCreateButton()
    {
      _estimateHelper.CreateEstimateFromProjectPageNewProject();
    }

    [When(@"the estimator click create estimate,enter valid data, Select Project as Create New Project  and click on cancel button")]
    public void WhenEstimatorClickCreateEstimateEnterValidDataSelectProjectAsCreateNewProjectAndClickOnCancelButton()
    {
      _estimateHelper.CancelEstimateFromProjectPageNewProject();
    }
  }
}
