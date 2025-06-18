using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;

namespace hcui_e2e.Pages.Assemblies
{
  public class AssembliesPage : BasePageModel
  {
    public AssembliesPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byAddTopFolder = By.Id("addTopLevelList");
    private By _byAllAssembliesDisplayed = By.CssSelector("[data-test-field='description']");
    private By _byAllFoldersDisplayed = By.CssSelector("[data-test-field='list-description']");
    private By _byArrowToCollapseFolder = By.CssSelector(".dx-treelist-empty-space.dx-treelist-expanded");
    private By _byArrowToExpandFolder = By.CssSelector(".dx-treelist-empty-space.dx-treelist-collapsed");
    private By _byAssemblyDescription = By.CssSelector("[data-test-field='description']");
    private By _byCancelDeleteAssemblyButton = By.Id("modalCancel");
    private By _byCancelDeleteFolderButton = By.Id("modalSubmit");
    private By _byCancelNewFolderButton = By.Id("btnCancelNewList");
    private By _byCreateAssemblyButton = By.Id("createAssemblyButton");
    private By _byCreateButton = By.Id("addListButton");
    private By _byCreateFolderButton = By.Id("btnCreateList");
    private By _byCreateFolderDialog = By.CssSelector(".dx-popup-flex-height");
    private By _byDeleteAssemblyButton = By.Id("deleteAssemblyButton");
    private By _byDeleteAssemblySubmit = By.Id("modalSubmit");
    private By _byDeleteButton = By.Id("deleteListButton");
    private By _byDeleteFolderButton = By.Id("modalSubmit");
    private By _byDuplicateAssemblyButton = By.Id("duplicateAssemblyButton");
    private By _byEditAssemblyButton = By.Id("editAssemblyButton");
    private By _byEditFolderButton = By.Id("editListButton");
    private By _byFolderName = By.CssSelector("[data-test-field='list-description']");
    private By _byGreenToastMessage = By.Id("toastSuccess");
    private By _byInputField = By.Id("listDescription");
    private By _byNoAssemblyCard = By.Id("noAssembliesCard");
    private By _byNoAssemblyMessage = By.Id("noAssembliesMessage");
    private By _byNoListsCard = By.Id("noListsCard");
    private By _byNoDataMessage = By.CssSelector(".dx-treelist-nodata");
    private By _byNoSelectedFolderCard = By.Id("noSelectedListMessage");
    private By _byNoSelectedListCard = By.Id("noSelectedListCard");
    private By _byWarningAssemblyUniqueName = By.CssSelector(".theme-input-error-message");

    #endregion By Locators

    #region Methods

    public void ClearInput()
    {
      ActionsHelper.Clear(_byInputField);
    }

    public void ClickAddButton() => ActionsHelper.Click(_byCreateButton);

    public void ClickAddTopFolder() => ActionsHelper.Click(_byAddTopFolder);

    public void ClickArrowToCollapseFolder() => ActionsHelper.Click(_byArrowToCollapseFolder);

    public void ClickArrowToExpandFolder() => ActionsHelper.Click(_byArrowToExpandFolder);

    public void ClickCancelCreateFolder() => ActionsHelper.Click(_byCancelNewFolderButton);

    public void ClickCancelDeleteFolder() => ActionsHelper.Click(_byCancelDeleteFolderButton);

    public void ClickCreateAssembly() => ActionsHelper.Click(_byCreateAssemblyButton);

    public void ClickCreateFolder() => ActionsHelper.Click(_byCreateFolderButton);

    public void ClickDeleteAssembly() => ActionsHelper.Click(_byDeleteAssemblyButton);

    public void ClickDeleteAssemblySubmit() => ActionsHelper.Click(_byDeleteAssemblySubmit);

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void ClickDeleteFolder() => ActionsHelper.Click(_byDeleteFolderButton);

    public void ClickDuplicateButton() => ActionsHelper.Click(_byDuplicateAssemblyButton);

    public void ClickEditAssemblyButton() => ActionsHelper.Click(_byEditAssemblyButton);

    public void ClickEditFolderButton() => ActionsHelper.Click(_byEditFolderButton);

    public void ClickAssembly(int index) => ActionsHelper.Click(_byAllAssembliesDisplayed, index: index);

    public void ClickyCancelDeleteAssembly() => ActionsHelper.Click(_byCancelDeleteAssemblyButton);

    public void DoubleClickAssemblyDescription() => ActionsHelper.DoubleClick(_byAssemblyDescription);

    public void DragAndDropAssemblyIntoFolder() => ActionsHelper.DragAndDrop(_byAllAssembliesDisplayed, _byAllFoldersDisplayed,
      indexSource: 0, indexTarget: 1);

    public void DragAndDropFolderIntoAnotherFolder() => ActionsHelper.DragAndDrop(_byAllFoldersDisplayed, _byAllFoldersDisplayed,
      indexSource: 0, indexTarget: 1);

    public int GetFolderCount() => ActionsHelper.ReturnCount(_byFolderName);

    public void InsertNameFolder(string folderName)
    {
      ActionsHelper.Click(_byInputField);
      ActionsHelper.SendKeys(_byInputField, folderName);
    }

    public int ReturnNumberOfAssemblies() => ActionsHelper.ReturnCount(_byAssemblyDescription);

    public string ReturnTextForAssemblyName(int index) => ActionsHelper.ReturnText(_byAssemblyDescription, index: index);

    public string ReturnTextForFolderName(int index) => ActionsHelper.ReturnText(_byFolderName, index: index);

    public string ReturnTextForNoAssemblyMessage() => ActionsHelper.ReturnText(_byNoAssemblyMessage);

    public string ReturnTextForNoDataMessage() => ActionsHelper.ReturnText(_byNoDataMessage);

    public string ReturnWarningTextForAssemblyUniqueName() => ActionsHelper.ReturnText(_byWarningAssemblyUniqueName);

    public void SelectFolderByIndex(int index)
    {
      WaitHelper.WaitUntilElementIsVisible(_byFolderName);
      try
      {
        ActionsHelper.Click(_byFolderName, index: index);
      }
      catch (Exception)
      {
        ActionsHelper.Click(_byFolderName, index: index);
      }
    }

    public void WaitForCreateFolderDialogToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byCreateFolderDialog);

    public void WaitUntilCreateAssemblyButtonIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byCreateAssemblyButton, Times.THREE_SECONDS);

    public void WaitUntilNoDataMessageIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoDataMessage);

    public void WaitUntilNoSelectedFolderCardIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoSelectedFolderCard);

    public void WaitUntilCreateInitialListCardIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoListsCard);

    public void WaitForGreenToastMessageToBeInVisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenToastMessage);

    public void WaitForNoAssemblyCardToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoAssemblyCard);

    public void WaitForNoSelectedListCardToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoSelectedListCard);

    #endregion Methods
  }
}
