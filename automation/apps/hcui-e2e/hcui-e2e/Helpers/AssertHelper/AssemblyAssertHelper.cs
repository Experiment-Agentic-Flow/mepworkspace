using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssemblyBuilder;
using hcui_e2e.Pages.Assemblies;
using MEP.automation.core.Configuration;
using MEP.automation.core.Pages;
using Xunit;

namespace hcui_e2e.Helpers.AssertHelper
{
  public class AssemblyAssertHelper
  {
    private AssembliesHelper _assembliesHelper;
    private AssembliesPage _assembliesPage;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private Spinners _spinner;

    public AssemblyAssertHelper(AssembliesHelper assembliesHelper, AssembliesPage assembliesPage, AssemblyBuilderHelper assemblyBuilderHelper,
      Spinners spinner)
    {
      _assembliesHelper = assembliesHelper;
      _assembliesPage = assembliesPage;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _spinner = spinner;
    }

    public void AssemblyNamePresent(string assemblyName, int index)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(assemblyName, _assembliesPage.ReturnTextForAssemblyName(index));
    }

    public void AssemblyBuilderPageOpened()
    {
      string URL = _assembliesHelper.GetUrl();
      Assert.Equal(URL, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assembly-builder");
      _assemblyBuilderHelper.CancelCreateAssembly();
    }

    public void WarningTextForAssemblyUniqueNamePresent(string warningUniqueFolderName)
    {
      Assert.Equal(warningUniqueFolderName, _assembliesPage.ReturnWarningTextForAssemblyUniqueName());
      _assembliesPage.ClickCancelCreateFolder();
    }

    public void FolderNameNotPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.NotEqual(folderName, _assembliesPage.ReturnTextForFolderName(index));
    }

    public void FolderNamePresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.Equal(folderName, _assembliesPage.ReturnTextForFolderName(index));
    }

    public void MovedFolderPresent(string folderName, int index)
    {
      _assembliesHelper.ExpandFolder();
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.Equal(folderName, _assembliesPage.ReturnTextForFolderName(index));
      _assembliesHelper.CollapseFolder();
    }

    public void NoAssemblyMessagePresent(string noAssemblyMessage)
    {
      Assert.Equal(noAssemblyMessage, _assembliesPage.ReturnTextForNoAssemblyMessage());
    }

    public void NoDataMessagePresent(string noData)
    {
      Assert.Equal(noData, _assembliesPage.ReturnTextForNoDataMessage());
    }

    public void NumberOfAssemblies(int noOfAssemblies)
    {
      Assert.Equal(noOfAssemblies, _assembliesPage.ReturnNumberOfAssemblies());
    }
  }
}
