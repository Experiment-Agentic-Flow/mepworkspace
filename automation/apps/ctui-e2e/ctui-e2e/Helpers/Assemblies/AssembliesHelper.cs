using ctui_e2e.Helpers.AssemblyBuilder;
using ctui_e2e.Pages.Assemblies;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using System.Reflection;
using System.Threading;
using Xunit;

namespace ctui_e2e.Helpers.Assemblies
{
  public class AssembliesHelper : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private Spinners _spinner;
    private AssembliesPage _assembliesPage;
    private AssemblyBuilderHelper _assemblyBuilderHelper;

    public AssembliesHelper(WebDriverManager webDriverManager, Spinners spinner, AssembliesPage assembliesPage, AssemblyBuilderHelper assemblyBuilderHelper) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _spinner = spinner;
      _assembliesPage = assembliesPage;
      _assemblyBuilderHelper = assemblyBuilderHelper;
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }

    public void CreateAssembly(string assemblyName, string itemName)
    {
      AddAssembly(0);
      _assemblyBuilderHelper.AddAssemblyName(assemblyName);
      _assemblyBuilderHelper.AddItem(itemName);
      _assemblyBuilderHelper.SaveAssembly();
      _assemblyBuilderHelper.CloseAssembly();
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

    public void MoveAssemblyIntoAnotherFolder()
    {
      _assembliesPage.DragAndDropAssemblyIntoFolder();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void MoveFolderIntoAnotherFolder()
    {
      _assembliesPage.DragAndDropFolderIntoAnotherFolder();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SelectFolder(int index)
    {
      _assembliesPage.SelectFolderByIndex(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
    public void SelectAssembly(int index)
    {
      _assembliesPage.ClickFirstAssembly(index);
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

    public void DeleteAllFolders()
    {
      var count = _assembliesPage.ReturnNumberOfFolders();

      for (int i = 0; i < count; i++)
      {
        _assembliesPage.SelectFolderByIndex(0);
        _spinner.WaitForTinyBlueSpinnerToBeInvisible();
        _assembliesPage.ClickDeleteButton();
        _assembliesPage.ClickDeleteFolder();
        _assembliesPage.WaitUntilCreateAssemblyButtonIsInvisible();
        _waitHelper.PowerNap("large");
      }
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
