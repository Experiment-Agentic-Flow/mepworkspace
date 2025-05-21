using hcui_e2e.Helpers.AssemblyBuilder;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.Assemblies;
using hcui_e2e.Pages.AssemblyBuilder;
using hcui_e2e.Pages.ItemLibrary;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using Xunit;

namespace hcui_e2e.Helpers.Assemblies
{
  public class AssembliesHelper : BasePageModel
  {
    private AssembliesPage _assembliesPage;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private ItemsPage _itemsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public AssembliesHelper(AssembliesPage assembliesPage, AssemblyBuilderHelper assemblyBuilderHelper, AssemblyBuilderPage assemblyBuilderPage, ItemsPage itemsPage,
      Spinners spinner, WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _assembliesPage = assembliesPage;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assemblyBuilderPage = assemblyBuilderPage;
      _itemsPage = itemsPage;
      _spinner = spinner;
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public void CreateFolder(string folderName, int index)
    {
      _waitHelper.WaitUntilUrlContains("assemblies");
      AddFolder(folderName, toastMessageDataList[16]);
      AddAssembly(index);
    }

    public void AddAssembly(int index)
    {
      _assembliesPage.WaitForNoSelectedListCardToBeVisible();
      _assembliesPage.SelectFolderByIndex(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.WaitForNoAssemblyCardToBeVisible();
      _assembliesPage.ClickCreateAssembly();
    }

    public void AddFolder(string folderName, Common.ToastMessage toastMessage = null, bool necessaryForTwoFoldersCreated = true)
    {
        if (necessaryForTwoFoldersCreated)
        {
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
          _assembliesPage.WaitUntilNoDataMessageIsVisible();
          _assembliesPage.WaitUntilCreateInitialListCardIsVisible();
        }
        _assembliesPage.ClickAddButton();
        _assembliesPage.InsertNameFolder(folderName);
        _assembliesPage.ClickCreateFolder();
        _spinner.WaitForTinyBlueSpinnerToBeInvisible();

        if (toastMessage != null)
        {
          _itemsPage.VerifyGreenToastMessage(toastMessage.Message);
          _assembliesPage.WaitForGreenToastMessageToBeInVisible();
        }
    }

    public void AddSubFolder(string folderName)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.ClickAddButton();
      _assembliesPage.InsertNameFolder(folderName);
      _assembliesPage.ClickCreateFolder();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void AddTopFolder(string topFolderName)
    {
      _assembliesPage.ClickAddButton();
      _assembliesPage.InsertNameFolder(topFolderName);
      _assembliesPage.ClickAddTopFolder();
      _assembliesPage.ClickCreateFolder();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap();
    }

    //public void AssemblyIsPresent(string assemblyName)
    //{
    //  _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    //  _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    //  Assert.Equal(assemblyName, _assembliesPage.ReturnTextForAssemblyName());
    //}

    public void CancelAddFolder(string folderName)
    {
      _assembliesPage.ClickAddButton();
      _assembliesPage.InsertNameFolder(folderName);
      _assembliesPage.ClickCancelCreateFolder();
      _assembliesPage.WaitForCreateFolderDialogToBeInvisible();
    }

    public void CancelDeletingAssembly()
    {
      _assembliesPage.ClickDeleteAssembly();
      _assembliesPage.ClickyCancelDeleteAssembly();
    }

    public void CancelDeletingFolder()
    {
      _assembliesPage.ClickDeleteButton();
      _assembliesPage.ClickCancelDeleteFolder();
    }

    public void CancelEditingFolder(string folderNameEdited)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.ClickEditFolderButton();
      _assembliesPage.ClearInput();
      _assembliesPage.InsertNameFolder(folderNameEdited);
      _assembliesPage.ClickCancelCreateFolder();
    }

    public void ClickCloseAssembly()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assemblyBuilderPage.ClickCloseAssembly();
    }

    public void CollapseFolder()
    {
      _waitHelper.PowerNap("large");
      _assembliesPage.ClickArrowToCollapseFolder();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateAssembly(string assemblyName, string itemName)
    {
      AddAssembly(0);
      _assemblyBuilderHelper.AddAssemblyName(assemblyName);
      _assemblyBuilderHelper.AddItem(itemName);
      _assemblyBuilderHelper.SaveAssembly();
      _assemblyBuilderHelper.CloseAssembly();
    }

    public void CreateAssemblyInEstimation(string folderName, int index, string assemblyName, string itemName)
    {
      AddFolder(folderName, toastMessageDataList[16]);
      AddAssembly(index);
      _assemblyBuilderHelper.AddAssemblyName(assemblyName);
      _assemblyBuilderHelper.AddItem(itemName);
      _assemblyBuilderHelper.AddItem(itemName);
      _assemblyBuilderHelper.SaveAssembly();
      _assemblyBuilderHelper.CloseAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CreateAssemblyInEstimationWithCompanyValueItem(string folderName, int index, string assemblyName, string itemName, string catalogNumber)
    {
      AddFolder(folderName, toastMessageDataList[16]);
      AddAssembly(index);
      _assemblyBuilderHelper.AddAssemblyName(assemblyName);
      _assemblyBuilderHelper.AddItemCompanyValues(itemName, catalogNumber);
      _assemblyBuilderHelper.SaveAssembly();
      _assemblyBuilderHelper.CloseAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void DeleteAllFolders()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      var count = _assembliesPage.GetFolderCount();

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

    public void DeleteAssembly()
    {
      _assembliesPage.ClickDeleteAssembly();
      _assembliesPage.ClickDeleteAssemblySubmit();
    }

    public void DeleteFolder()
    {
      _assembliesPage.ClickDeleteButton();
      _assembliesPage.ClickDeleteFolder();
      _assembliesPage.WaitUntilNoDataMessageIsVisible();
    }

    public void DuplicateAssembly()
    {
      _assembliesPage.ClickDuplicateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
    }

    public void EditFolder(string folderNameEdited)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assembliesPage.ClickEditFolderButton();
      _assembliesPage.ClearInput();
      _assembliesPage.InsertNameFolder(folderNameEdited);
      _assembliesPage.ClickCreateFolder();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void ExpandFolder()
    {
      _waitHelper.PowerNap("large");
      _assembliesPage.ClickArrowToExpandFolder();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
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

    public void OpenAssembly()
    {
      _assembliesPage.DoubleClickAssemblyDescription();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void OpenAssemblyClickingEditButton()
    {
      _assembliesPage.ClickAssembly(0);
      _assembliesPage.ClickEditAssemblyButton();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void SelectAssembly(int index)
    {
      _assembliesPage.ClickAssembly(index);
    }

    public void SelectFolder(int index)
    {
      _assembliesPage.SelectFolderByIndex(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
