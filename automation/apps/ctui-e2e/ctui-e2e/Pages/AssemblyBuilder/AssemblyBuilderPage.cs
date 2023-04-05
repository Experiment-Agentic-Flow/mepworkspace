using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
namespace ctui_e2e.Pages.AssemblyBuilder
{
  public class AssemblyBuilderPage : BasePageModel
  {
    public AssemblyBuilderPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region//By Locators

    private By _bySaveAssemblyButton = By.Id("saveAssemblyButton");
    private By _byCloseAssemblyButton = By.Id("closeAssemblyButton");
    private By _bySearchItemButton = By.Id("btnSearch");
    private By _byAddItemButton = By.Id("add-search-item");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byAssemblyNameInput = By.Id("assemblyName");
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byContentSearchSpinner = By.CssSelector(".mep-spinner-background[_ngcontent-bjn-c412]");
    private By _byQuantityInput = By.ClassName("dx-texteditor-input");
    private By _byClearQuantityButton = By.CssSelector(".dx-icon");
    
    #endregion

    #region Methods

    public void ClickSaveAssembly() => ActionsHelper.Click(_bySaveAssemblyButton);
    public void ClickCloseAssembly() => ActionsHelper.Click(_byCloseAssemblyButton);
    public void ClickSearchItem() => ActionsHelper.Click(_bySearchItemButton);
    public void ClickAddItem() => ActionsHelper.Click(_byAddItemButton);
    public void ClickContentSearchInput() => ActionsHelper.Click(_byContentSearchInput);
    public void ClickAssemblyNameInput() => ActionsHelper.Click(_byAssemblyNameInput);
    public void ClickQuantityInput() => ActionsHelper.Click(_byQuantityInput);
    public void ClickClearQuantityButton() => ActionsHelper.Click(_byClearQuantityButton);
    public void WaitUntilContentSearchSpinnerIsNotVisible() => WaitHelper.WaitUntilElementIsInvisible(_byContentSearchSpinner);
    public void InsertAssemblyName(string assemblyName)
    {
      ClickAssemblyNameInput();
      ActionsHelper.SendKeys(_byAssemblyNameInput, assemblyName);
    }
    public void SearchItem(string itemName)
    {
      WaitHelper.WaitUntilUrlContains("assembly-builder");
      ClickContentSearchInput();
      ActionsHelper.SendKeys(_byContentSearchInput, itemName);
      ClickSearchItem();
    }
    public void SelectItemByDescription(string itemName)
    {
      ActionsHelper.ClickOnEqualText(_byItemDescription, itemName);
    }

    public void InsertNewQty(string newQuantity)
    {
      ActionsHelper.SendKeys(_byQuantityInput, newQuantity);
      ActionsHelper.HitTabKey(_byQuantityInput);
    }
    
    #endregion
  }
}
