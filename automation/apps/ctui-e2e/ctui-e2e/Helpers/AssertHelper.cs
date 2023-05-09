using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Pages.Assemblies;
using MEP.automation.core.Pages;
using Xunit;

namespace ctui_e2e.Helpers
{
  public class AssertHelper
  {
    private AssembliesHelper _assembliesHelper;
    private AssembliesPage _assembliesPage;
    private Spinners _spinner;

    public AssertHelper(AssembliesHelper assembliesHelper, AssembliesPage assembliesPage, Spinners spinner)
    {
      _assembliesHelper = assembliesHelper;
      _assembliesPage = assembliesPage;
      _spinner = spinner;
    }

    public void AssertHelper_AssembliesGrid(string assemblyName)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(assemblyName, _assembliesPage.ReturnTextForAssemblyName());
    }

    public void AssertHelper_FolderNotPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.NotEqual(folderName, _assembliesPage.ReturnTextForFolderName(index));
      _assembliesHelper.SelectFolder(index);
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

    public void AssertHelper_NoDataPresent(string noData)
    {
      Assert.Equal(noData, _assembliesPage.ReturnTextForNoDataMessage());
      _assembliesHelper.DeleteAllFolders();
    }
  }
}
