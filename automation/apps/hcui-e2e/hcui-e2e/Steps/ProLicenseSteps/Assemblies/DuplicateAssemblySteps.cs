using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ProLicenseSteps.Assemblies
{
  [Binding]
  public class DuplicateAssemblySteps
  {
    private AssembliesHelper _assembliesHelper;
    private AssemblyAssertHelper _assemblyAssertHelper;
    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);

    public DuplicateAssemblySteps(AssembliesHelper assembliesHelper, AssemblyAssertHelper assemblyAssertHelper)
    {
      _assembliesHelper = assembliesHelper;
      _assemblyAssertHelper = assemblyAssertHelper;
    }

    [When(@"the estimator clicks on duplicate assembly")]
    public void WhenTheEstimatorClicksOnDuplicateAssembly()
    {
      _assembliesHelper.DuplicateAssembly();
    }

    [Then(@"the assembly is duplicated")]
    public void ThenTheAssemblyIsDuplicated()
    {
      _assemblyAssertHelper.NumberOfAssemblies(_assemblyLibraryData.noOfAssemblies);
    }
  }
}
