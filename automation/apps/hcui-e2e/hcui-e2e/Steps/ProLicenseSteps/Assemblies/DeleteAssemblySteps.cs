using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ProLicenseSteps.Assemblies
{
  [Binding]
  public class DeleteAssemblySteps
  {
    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);
    private AssembliesHelper _assembliesHelper;
    private AssemblyAssertHelper _assemblyAssertHelper;
    
    public DeleteAssemblySteps(AssembliesHelper assembliesHelper, AssemblyAssertHelper assemblyAssertHelper)
    {
      _assembliesHelper = assembliesHelper;
      _assemblyAssertHelper = assemblyAssertHelper;
    }

    [When(@"the estimator cancel deleting assembly")]
    public void WhenTheEstimatorCancelDeletingAssembly()
    {
      _assembliesHelper.CancelDeletingAssembly();
    }

    [When(@"the estimator clicks on delete button")]
    public void WhenTheEstimatorClicksOnDeleteButton()
    {
      _assembliesHelper.DeleteAssembly();
    }

    [Then(@"the assembly is deleted")]
    public void ThenTheAssemblyIsDeleted()
    {
      _assemblyAssertHelper.NoAssemblyMessagePresent(_assemblyLibraryData.noAssemblyMessage);
    }

    [Then(@"the assembly is not deleted")]
    public void ThenTheAssemblyIsNotDeleted()
    {
      _assemblyAssertHelper.AssemblyNamePresent(_assemblyLibraryData.assemblyName);
    }
  }
}
