using hcui_e2e.Helpers.Assemblies;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ProLicenseSteps.FolderStrcutureSteps
{
  [Binding]
  public class DeleteFolderSteps
  {
    private AssembliesHelper _assembliesHelper;

    public DeleteFolderSteps(AssembliesHelper assembliesHelper)
    {
      _assembliesHelper = assembliesHelper;
    }

    [Given(@"the estimator selects folder")]
    public void GivenTheEstimatorSelectsFolder()
    {
      _assembliesHelper.SelectFolder(0);
    }

    [When(@"the estimator deletes folder")]
    public void WhenTheEstimatorDeletesFolder()
    {
      _assembliesHelper.DeleteFolder();
    }

    [When(@"the estimator cancel deleting folder")]
    public void WhenTheEstimatorCancelDeletingFolder()
    {
      _assembliesHelper.CancelDeletingFolder();
    }
  }
}
