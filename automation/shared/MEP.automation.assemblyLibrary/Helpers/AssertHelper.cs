using MEP.automation.assemblyLibrary.Helpers.Assemblies;
using MEP.automation.assemblyLibrary.Helpers.AssemblyBuilder;
using MEP.automation.assemblyLibrary.Pages.Assemblies;
using MEP.automation.core.Configuration;
using MEP.automation.core.Pages;
using Xunit;

namespace MEP.automation.assemblyLibrary.Helpers
{
  public class AssertHelper
  {
    private AssembliesHelper _assembliesHelper;
    private AssembliesPage _assembliesPage;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private Spinners _spinner;

    public AssertHelper(AssembliesHelper assembliesHelper, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesPage assembliesPage, Spinners spinner)
    {
      _assembliesHelper = assembliesHelper;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assembliesPage = assembliesPage;
      _spinner = spinner;
    }

    public void AssertHelper_AssembliesGrid(string assemblyName)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(assemblyName, _assembliesPage.ReturnTextForAssemblyName());
    }

    public void AssertHelper_AssemblyBuilderPageOpened()
    {
      string URL = _assembliesHelper.GetUrl();
      Assert.Equal(URL, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assembly-builder-new");
      _assemblyBuilderHelper.CancelCreateAssembly();
    }

    public void AssertHelper_FolderNotAdded(string warningUniqueFolderName)
    {
      Assert.Equal(warningUniqueFolderName, _assembliesPage.ReturnWarningTextForAssemblyUniqueName());
      _assembliesPage.ClickCancelCreateFolder();
    }

    public void AssertHelper_FolderNotPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.NotEqual(folderName, _assembliesPage.ReturnTextForFolderName(index));
    }

    public void AssertHelper_FolderPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.Equal(folderName, _assembliesPage.ReturnTextForFolderName(index));
    }

    public void AssertHelper_MovedFolderPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.Equal(folderName, _assembliesPage.ReturnTextForFolderName(index));
      _assembliesHelper.CollapseFolder();
    }

    public void AssertHelper_NoAssemblyCardPresent(string noAssemblyMessage)
    {
      Assert.Equal(noAssemblyMessage, _assembliesPage.ReturnTextForNoAssemblyMessage());
    }

    public void AssertHelper_NoDataPresent(string noData)
    {
      Assert.Equal(noData, _assembliesPage.ReturnTextForNoDataMessage());
    }

    public void AssertHelper_NoOfAssemblies(int noOfAssemblies)
    {
      Assert.Equal(noOfAssemblies, _assembliesPage.ReturnNumberOfAssemblies());
    }
  }
}
