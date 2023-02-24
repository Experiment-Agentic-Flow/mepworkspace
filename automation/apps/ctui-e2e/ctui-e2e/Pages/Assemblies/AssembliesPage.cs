using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace ctui_e2e.Pages.Assemblies
{
  public class AssembliesPage : BasePageModel
  {
    public AssembliesPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators
    
    private By _byCreateButton = By.Id("addButton");
    private By _byEditButton = By.Id("editButton");
    private By _byDeleteButton = By.Id("deleteFolderButton");
    private By _byDeleteFolderButton = By.Id("modalSubmit");
    private By _byCancelDeleteFolderButton = By.Id("modalCancel");
    private By _byCreateFolderButton = By.Id("btnCreateFolder");
    private By _byCancelNewFolderButton = By.Id("btnCancelNewFolder");
    private By _byInputField = By.Id("folderName");
    private By _byFolderName = By.CssSelector("[data-test-field=\"folderName\"]");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byCreateFolderDialog = By.CssSelector(".dx-popup-flex-height");
    private By _byClearButton = By.Id("folderNameClearBtn");
    private By _byNoAssemblyCard = By.Id("noAssembliesCard");
    private By _byNoSelectedFolderCard = By.Id("noSelectedFolderCard");
    private By _byCreateAssemblyButton = By.Id("createAssembly");
    private By _byNoDataMessage = By.CssSelector(".dx-treelist-nodata");
    private By _byAssemblyDescription = By.CssSelector("[data-test-field=\"assetName\"]");

    #endregion

    #region Methods

    public void WaitUntilAddFolderButtonExists() => WaitHelper.WaitUntilElementExists(_byCreateButton);
    public void WaitUntilNoSelectedFolderCardIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoSelectedFolderCard);
    public void WaitUntilNoAssemblyCardIsVisible()  => WaitHelper.WaitUntilElementIsVisible(_byNoAssemblyCard); 
    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);
    public void WaitForCreateFolderDialogToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byCreateFolderDialog);
    public void WaitUntilNoDataMessageIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byNoDataMessage);
    public void ClickAddButton() => ActionsHelper.Click(_byCreateButton);
    public void ClickEditButton() => ActionsHelper.Click(_byEditButton);
    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);
    public void ClickDeleteFolder() => ActionsHelper.Click(_byDeleteFolderButton);
    public void ClickCancelDeleteFolder() => ActionsHelper.Click(_byCancelDeleteFolderButton);
    public void ClickCreateFolder() => ActionsHelper.Click(_byCreateFolderButton);
    public void ClickCancelCreateFolder() => ActionsHelper.Click(_byCancelNewFolderButton);
    public void ClickCreateAssembly() => ActionsHelper.Click(_byCreateAssemblyButton);
    public void ClearInput()
    {
      ActionsHelper.Click(_byInputField);
      ActionsHelper.Backspace(_byInputField);
      ActionsHelper.Click(_byClearButton);
    }
    public void InsertNameFolder(string folderName)
    {
      ActionsHelper.Click(_byInputField);
      ActionsHelper.SendKeys(_byInputField, folderName);
    }
    public string ReturnTextForFolderName(int index) => ActionsHelper.ReturnText(_byFolderName, index: index);
    public void SelectFolderByIndex(int index)
    {
      WaitHelper.WaitUntilElementIsVisible(_byFolderName);
      ActionsHelper.Click(_byFolderName, index: index);
    }
    public string ReturnTextForAssemblyName() => ActionsHelper.ReturnText(_byAssemblyDescription);

    #endregion
  }
}
