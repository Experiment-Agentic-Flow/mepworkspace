using ctui_e2e.Pages.Assemblies;
using MEP.automation.core;
using MEP.automation.core.Pages;
using Xunit;

namespace ctui_e2e.Helpers.Assemblies
{
  public class AssembliesHelper
  {
    private WebDriverManager _webDriverManager;
    private AssembliesPage _assembliesPage;
    private Spinners _spinner;

    public AssembliesHelper(WebDriverManager webDriverManager, Spinners spinner)
    {
      _webDriverManager = webDriverManager;
      _assembliesPage = new AssembliesPage(webDriverManager);
      _spinner = spinner;
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }

    public void AddFolder(string folderName)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.ClickAddButton();
      _assembliesPage.InsertNameFolder(folderName);
      _assembliesPage.ClickCreateFolder();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.WaitUntilNoSelectedFolderCardIsVisible();
    }

    public void CancelAddFolder(string folderName)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.ClickAddButton();
      _assembliesPage.InsertNameFolder(folderName);
      _assembliesPage.ClickCancelCreateFolder();
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
    }

    public void FolderIsPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.Equal(folderName, _assembliesPage.ReturnTextForFolderName(index));
    }

    public void FolderIsNotPresent(string folderName, int index)
    {
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
      Assert.NotEqual(folderName, _assembliesPage.ReturnTextForFolderName(index));
    }

    public void SelectFolder(int index)
    {
      _assembliesPage.SelectFolderByIndex(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.WaitUntilNoAssemblyCardIsVisible();
    }

    public void EditFolder(string folderNameEdited)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.ClickEditButton();
      _assembliesPage.ClearInput();
      _assembliesPage.InsertNameFolder(folderNameEdited);
      _assembliesPage.ClickCreateFolder();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CancelEditingFolder(string folderNameEdited)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.ClickEditButton();
      _assembliesPage.ClearInput();
      _assembliesPage.InsertNameFolder(folderNameEdited);
      _assembliesPage.ClickCancelCreateFolder();
    }

    public void DeleteFolder()
    {
      _assembliesPage.ClickDeleteButton();
      _assembliesPage.ClickDeleteFolder();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.WaitUntilNoDataMessageIsVisible();
    }

    public void CancelDeletingFolder()
    {
      _assembliesPage.ClickDeleteButton();
      _assembliesPage.ClickCancelDeleteFolder();
      _assembliesPage.WaitUntilNoAssemblyCardIsVisible();
    }

    public void AddAssembly(int index)
    {
      _assembliesPage.SelectFolderByIndex(index);
      _assembliesPage.WaitUntilNoAssemblyCardIsVisible();
      _assembliesPage.ClickCreateAssembly();
    }

    public void AssemblyIsPresent(string assemblyName)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(assemblyName, _assembliesPage.ReturnTextForAssemblyName());
    }

    public void NoDataInFolderStructure(string noData)
    {
      Assert.Equal(noData, _assembliesPage.ReturnTextForNoDataMessage());
    }
  }
}
