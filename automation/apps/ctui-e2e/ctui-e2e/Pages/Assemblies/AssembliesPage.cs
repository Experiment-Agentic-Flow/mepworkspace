using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace ctui_e2e.Pages.Assemblies
{
  public class AssembliesPage : BasePageModel
  {
    public AssembliesPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    //By Elements
    private By _byCreateButton = By.Id("addButton");
    private By _byEditButton = By.Id("editButton");
    private By _byDeleteButton = By.Id("deleteButton");
    private By _byDeleteDialogButton = By.Id("modalSubmit");
    private By _byCancelDeleteFolderButton = By.Id("modalCancel");
    private By _byCreateFolderButton = By.Id("btnCreateFolder");
    private By _byCancelNewFolderButton = By.Id("btnCancelNewFolder");
    private By _byInputField = By.Id("folderName");
    private By _byFolderName = By.ClassName("dx-treelist-text-content");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byDialogFolder = By.CssSelector(".dx-popup-flex-height");

    //IWebElements
    //IReadOnlyCollection
    private IReadOnlyCollection<IWebElement> _allFolderNames => WebDriver.FindElements(_byFolderName);
    //Methods
    public void WaitUntilAddFolderButtonExists() => WaitHelper.WaitUntilElementExists(_byCreateButton);
    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);
    public void WaitForDialogFolderToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byDialogFolder);
    public void ClickAddButton() => ActionsHelper.Click(_byCreateButton);
    public void ClickEditButton() => ActionsHelper.Click(_byEditButton);
    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);
    public void ClickDeleteFolder() => ActionsHelper.Click(_byDeleteDialogButton);
    public void ClickCancelDeleteFolder() => ActionsHelper.Click(_byCancelDeleteFolderButton);
    public void ClickCreateFolder() => ActionsHelper.Click(_byCreateFolderButton);
    public void ClickCancelCreateFolder() => ActionsHelper.Click(_byCancelNewFolderButton);
    public void InsertNameFolder(string folderName)
    {
      ActionsHelper.Click(_byInputField);
      ActionsHelper.SendKeys(_byInputField, folderName);
    }
    public string ReturnTextForFolderName(int index) => ActionsHelper.ReturnText(_allFolderNames.ElementAt(index), _byFolderName);
  }
}
