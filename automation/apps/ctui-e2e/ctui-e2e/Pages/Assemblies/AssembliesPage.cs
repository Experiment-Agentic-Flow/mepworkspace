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

    //By Elements
    private By _byCreateButton = By.Id("addButton");
    private By _byEditButton = By.Id("editButton");
    private By _byDeleteButton = By.Id("deleteButton");
    private By _byDeleteDialogButton = By.Id("modalSubmit");
    private By _byCancelDeleteFolderButton = By.Id("modalCancel");
    private By _byCreateFolderButton = By.Id("btnCreateFolder");
    private By _byCancelNewFolderButton = By.Id("btnCancelNewFolder");
    private By _byInputField = By.Id("folderName");

    //IWebElements
    private IWebElement _FolderName => WebDriver.FindElement(_byInputField);
    //IReadOnlyCollection

    //Methods
    public void WaitUntilAddFolderButtonExists() => WaitHelper.WaitUntilElementExists(_byCreateButton);
    public void ClickAddButton() => ActionsHelper.Click(_byCreateButton);
    public void ClickEditButton() => ActionsHelper.Click(_byEditButton);
    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);
    public void ClickDeleteFolder() => ActionsHelper.Click(_byDeleteDialogButton);
    public void ClickCancelDeleteFolder() => ActionsHelper.Click(_byCancelDeleteFolderButton);
    public void ClickCreateFolder() => ActionsHelper.Click(_byCreateFolderButton);
    public void ClickCancelCreateFolder() => ActionsHelper.Click(_byCancelNewFolderButton);
    public void InsertNameFolder(string FolderName)
    {
      ActionsHelper.Click(_byInputField);
      ActionsHelper.SendKeys(_FolderName, FolderName);
    }
  }
}
