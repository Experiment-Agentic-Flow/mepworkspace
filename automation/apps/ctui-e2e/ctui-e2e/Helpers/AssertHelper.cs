using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Helpers.AssemblyBuilder;
using ctui_e2e.Pages.Assemblies;
using MEP.automation.core.Configuration;
using MEP.automation.core.Pages;
using Xunit;

namespace ctui_e2e.Helpers
{
  public class AssertHelper
  {
    private AssembliesHelper _assembliesHelper;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssembliesPage _assembliesPage;
    private Spinners _spinner;

    public AssertHelper(AssembliesHelper assembliesHelper, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesPage assembliesPage, Spinners spinner)
    {
      _assembliesHelper = assembliesHelper;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assembliesPage = assembliesPage;
      _spinner = spinner;
    }

    public void AssertHelper_AssemblyBuilderPageOpened()
    {
      string URL = _assembliesHelper.GetUrl();
      Assert.Equal(URL, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assembly-builder");
      _assemblyBuilderHelper.CancelCreateAssembly();
      _assembliesHelper.DeleteAllFolders();
    }

    public void AssertHelper_AssembliesGrid(string assemblyName)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(assemblyName, _assembliesPage.ReturnTextForAssemblyName());
    }

    public void AssertHelper_FolderNotAdded(string warningUniqueFolderName)
    {
      Assert.Equal(warningUniqueFolderName, _assembliesPage.ReturnWarningTextForAssemblyUniqueName());
      _assembliesPage.ClickCancelCreateFolder();
      _assembliesHelper.DeleteAllFolders();
    }

    public void AssertHelper_FolderNotPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.NotEqual(folderName, _assembliesPage.ReturnTextForFolderName(index));
      _assembliesHelper.DeleteAllFolders();
    }

    public void AssertHelper_FolderPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.Equal(folderName, _assembliesPage.ReturnTextForFolderName(index));
      _assembliesHelper.DeleteAllFolders();
    }

    public void AssertHelper_MovedFolderPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.Equal(folderName, _assembliesPage.ReturnTextForFolderName(index));
      _assembliesHelper.CollapseFolder();
      _assembliesHelper.DeleteAllFolders();
    }

    public void AssertHelper_NoAssemblyCardPresent(string noAssemblyMessage)
    {
      Assert.Equal(noAssemblyMessage, _assembliesPage.ReturnTextForNoAssemblyMessage());
      _assembliesHelper.DeleteAllFolders();
    }

    public void AssertHelper_NoDataPresent(string noData)
    {
      Assert.Equal(noData, _assembliesPage.ReturnTextForNoDataMessage());
      _assembliesHelper.DeleteAllFolders();
    }

   public void AssertHelper_NoOfAssemblies(int noOfAssemblies)
    {
      Assert.Equal(noOfAssemblies, _assembliesPage.ReturnNumberOfAssemblies());
      _assembliesHelper.DeleteAllFolders();
    }
  }
}
