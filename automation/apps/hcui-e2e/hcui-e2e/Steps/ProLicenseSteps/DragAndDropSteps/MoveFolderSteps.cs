using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ProLicenseSteps.DragAndDropSteps
{
  [Binding]
  public class MoveFolderSteps
  {
    private AssembliesHelper _assembliesHelper;
    private AssemblyAssertHelper _assemblyAssertHelper;
    private AssemblyLibraryData _assemblyLibraryData;

    public MoveFolderSteps(AssembliesHelper assembliesHelper, AssemblyAssertHelper assemblyAssertHelper, AssemblyLibraryData assembliesData)
    {
      _assembliesHelper = assembliesHelper;
      _assemblyAssertHelper = assemblyAssertHelper;
      _assemblyLibraryData = assembliesData;
    }

    [When(@"the estimator moves a folder into another folder")]
    public void WhenTheEstimatorMovesAFolderIntoAnotherFolder()
    {
      _assembliesHelper.MoveFolderIntoAnotherFolder();
    }

    [Then(@"the folder is present as a subfolder in the parent folder")]
    public void ThenTheFolderIsPresentAsASubfolderInTheParentFolder()
    {
      _assemblyAssertHelper.MovedFolderPresent(_assemblyLibraryData.folderUniqueName, 0);
    }
  }
}
