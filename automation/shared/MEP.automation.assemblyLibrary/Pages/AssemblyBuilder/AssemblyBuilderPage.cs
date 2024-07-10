using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.assemblyLibrary.Pages.AssemblyBuilder
{
  public class AssemblyBuilderPage : BasePageModel
  {
    public AssemblyBuilderPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byAddItemButton = By.Id("buttonAddItem");
    private By _byAssemblyItem = By.CssSelector("[data-test-field='itemDescription']");
    private By _byAssemblyNameInput = By.Id("assemblyName");
    private By _byCatalogNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byClearAssemblyNameButton = By.Id("assemblyNameClearBtn");
    private By _byClearQuantityButton = By.CssSelector("[class='dx-icon dx-icon-clear']");
    private By _byCloseAssemblyButton = By.Id("closeAssemblyButton");
    private By _byCloseDialogAssemblyButton = By.Id("closePanelContainer");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byDeleteItemButton = By.Id("deleteButton");
    private By _byLeaveButton = By.Id("modalSubmit");
    private By _byQuantityInput = By.CssSelector("[data-test-field='quantity']");
    private By _byQuantityInputSelected = By.CssSelector(".dx-texteditor-input");
    private By _bySaveAssemblyButton = By.Id("saveAssemblyButton");
    private By _bySearchItemButton = By.Id("btnSearch");
    private By _byStayButton = By.Id("modalCancel");

    #endregion By Locators

    #region Methods

    public void ClearAssemblyName()
    {
      ClickAssemblyNameInput();
      ActionsHelper.Backspace(_byAssemblyNameInput);
      ClickClearAssemblyNameButton();
    }

    public void ClickAddItem() => ActionsHelper.Click(_byAddItemButton);

    public void ClickAssemblyItem() => ActionsHelper.Click(_byAssemblyItem);

    public void ClickAssemblyNameInput() => ActionsHelper.Click(_byAssemblyNameInput);

    public void ClickClearAssemblyNameButton() => ActionsHelper.Click(_byClearAssemblyNameButton);

    public void ClickClearQuantityButton() => ActionsHelper.Click(_byClearQuantityButton);

    public void ClickCloseAssembly() => ActionsHelper.Click(_byCloseAssemblyButton);

    public void ClickCloseDialogAssemblyButton() => ActionsHelper.Click(_byCloseDialogAssemblyButton);

    public void ClickContentSearchInput() => ActionsHelper.Click(_byContentSearchInput);

    public void ClickDeleteItemButton() => ActionsHelper.Click(_byDeleteItemButton);

    public void ClickLeaveButton() => ActionsHelper.Click(_byLeaveButton);

    public void ClickQuantityInput() => ActionsHelper.Click(_byQuantityInput);

    public void ClickSaveAssembly() => ActionsHelper.Click(_bySaveAssemblyButton);

    public void ClickSearchItem() => ActionsHelper.Click(_bySearchItemButton);

    public void ClickStayButton() => ActionsHelper.Click(_byStayButton);

    public void InsertAssemblyName(string assemblyName)
    {
      ClickAssemblyNameInput();
      ActionsHelper.SendKeys(_byAssemblyNameInput, assemblyName);
    }

    public void InsertNewQty(string newQuantity) => ActionsHelper.SendKeys(_byQuantityInputSelected, newQuantity + Keys.Tab);

    public int ReturnNumberOfItemsFromAssembly() => ActionsHelper.ReturnCount(_byAssemblyItem);

    public string ReturnTextForAssemblyName() => ActionsHelper.ReturnText(_byAssemblyNameInput);

    public string ReturnTextForQuanity() => ActionsHelper.ReturnText(_byQuantityInput);

    public void SearchItem(string itemName)
    {
      WaitHelper.WaitUntilUrlContains("assembly-builder");
      ClickContentSearchInput();
      ActionsHelper.SendKeys(_byContentSearchInput, itemName);
      ClickSearchItem();
    }

    public void SelectItemByCatalogNumber(string catalogNumber) => ActionsHelper.ClickOnEqualText(_byCatalogNumber, catalogNumber);

    #endregion Methods
  }
}
