using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.AssemblyBuilder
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
    private By _byBase = By.CssSelector("[data-test-field='calculationBase']");
    private By _byBaseDropdown = By.CssSelector("[class='dx-dropdowneditor-icon']");
    private By _byBaseValue = By.CssSelector("[class='dx-item-content dx-list-item-content']");
    private By _byCatalogNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byClearAssemblyNameButton = By.Id("assemblyNameClearBtn");
    private By _byClearQuantityButton = By.CssSelector("[class='dx-icon dx-icon-clear']");
    private By _byCloseAssemblyButton = By.Id("closeAssemblyButton");
    private By _byCloseDialogAssemblyButton = By.Id("closePanelContainer");
    private By _byClosePanelContainer = By.Id("closePanelContainer");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byContentSource = By.CssSelector("[class='ng-option-label']");
    private By _byCustomLibraryCatalogNumber = By.CssSelector("[data-test-field='itemProps.catalogNumber']");
    private By _byDeleteContainer = By.Id("deleteContainer");
    private By _byDeleteItemButton = By.Id("deleteAssemblyItemButton");
    private By _byDeleteItemButtonDisabled = By.Id("deleteAssemblyItemButton");
    private By _byDropdownArrow = By.Id("content-sources");
    private By _byHowManyInput = By.CssSelector("[data-test-field='quantity']");
    private By _byHowManyInputSelected = By.CssSelector(".dx-texteditor-input");
    private By _byHowOften = By.CssSelector("[data-test-field='frequency']");
    private By _byHowOftenDisabled = By.CssSelector("[class='read-only-cell dx-cell-focus-disabled']");
    private By _byHowOftenInputSelected = By.CssSelector(".dx-texteditor-input");
    private By _byItemRow = By.CssSelector("[class='row-selector read-only-cell']");
    private By _byitemType = By.CssSelector("[data-test-field='itemType']");
    private By _byLeaveButton = By.Id("modalSubmit");
    private By _bySaveAssemblyButton = By.Id("saveAssemblyButton");
    private By _bySearchItemButton = By.Id("btnSearch");
    private By _byStayButton = By.Id("modalCancel");
    private By _byTooltipDeleteAssemblyItemButton = By.CssSelector(".dx-popup-content-scrollable .dx-template-wrapper");
    private By _byXButton = By.CssSelector("[class='ticons ticons-content_close']");
    private By _bySidePanelDropdownArrow = By.CssSelector("#sidePanel #content-sources");
    private By _bySidePanelContentSearchInput = By.CssSelector("#sidePanel #contentSearchInput");
    private By _bySidePanelSearchItemButton = By.CssSelector("#sidePanel #btnSearch");

    #endregion By Locators

    #region Methods

    public void ClearAssemblyName()
    {
      ClickAssemblyNameInput();
      ActionsHelper.Backspace(_byAssemblyNameInput);
      ClickClearAssemblyNameButton();
    }

    public void ClearHowManyfield() => ActionsHelper.Clear(_byHowManyInputSelected);

    public void ClearHowOftenfield() => ActionsHelper.Clear(_byHowOftenInputSelected);

    public void ClickAddItem() => ActionsHelper.Click(_byAddItemButton);

    public void ClickAddItemByIndex(int index) => ActionsHelper.Click(_byAddItemButton, index);

    public void ClickAssemblyItem() => ActionsHelper.Click(_byAssemblyItem);

    public void ClickAssemblyNameInput() => ActionsHelper.Click(_byAssemblyNameInput);

    public void ClickBase(int index) => ActionsHelper.Click(_byBase, index);

    public void ClickBaseDropDown(int index) => ActionsHelper.Click(_byBaseDropdown, index: index);

    public void ClickBaseValue(int index) => ActionsHelper.Click(_byBaseValue, index);

    public void ClickClearAssemblyNameButton() => ActionsHelper.Click(_byClearAssemblyNameButton);

    public void ClickCloseAssembly() => ActionsHelper.Click(_byCloseAssemblyButton);

    public void ClickCloseDialogAssemblyButton() => ActionsHelper.Click(_byCloseDialogAssemblyButton);

    public void ClickContentSearchInput() => ActionsHelper.Click(_byContentSearchInput);

    public void ClickContentSearchInputByIndex(int index) => ActionsHelper.Click(_byContentSearchInput, index);

    public void ClickDeleteItemButton() => ActionsHelper.Click(_byDeleteItemButton);

    public void ClickDropdownArrow(int index) => ActionsHelper.Click(_byDropdownArrow, index);

    public void ClickHowManyInput() => ActionsHelper.Click(_byHowManyInput);

    public void ClickHowOftenInput(int index) => ActionsHelper.Click(_byHowOften, index);

    public void ClickItemRow(int index) => ActionsHelper.Click(_byItemRow, index);

    public void ClickLeaveButton() => ActionsHelper.Click(_byLeaveButton);

    public void ClickSaveAssembly() => ActionsHelper.Click(_bySaveAssemblyButton);

    public void ClickSearchItem() => ActionsHelper.Click(_bySearchItemButton);

    public void ClickSearchItemByIndex(int index) => ActionsHelper.Click(_bySearchItemButton, index);

    public void ClickStayButton() => ActionsHelper.Click(_byStayButton);

    public void ClickXButton(int index) => ActionsHelper.Click(_byXButton, index);

    public void InsertAssemblyName(string assemblyName)
    {
      ClickAssemblyNameInput();
      ActionsHelper.SendKeys(_byAssemblyNameInput, assemblyName);
    }

    public void InsertNewHowMany(string newHowMany) => ActionsHelper.SendKeys(_byHowManyInputSelected, newHowMany + Keys.Tab);

    public void InsertNewHowOften(int index, string newHowOften) => ActionsHelper.SendKeys(_byHowOftenInputSelected, newHowOften + Keys.Tab, index);

    public bool IsClosePanelContainerVisible() => ActionsHelper.IsElementDisplayed(_byClosePanelContainer, Times.ONE_SECOND);

    public bool IsDeleteItemButtonDisabled() => ActionsHelper.IsElementEnabled(_byDeleteItemButtonDisabled, Times.FIVE_SECONDS);

    public bool IsHowOftenDisabled(int index) => ActionsHelper.IsElementDisplayed(_byHowOftenDisabled, index);

    public void MoveToDeleteButton() => ActionsHelper.MoveToElement(_byDeleteContainer);

    public int ReturnNumberOfItemsFromAssembly() => ActionsHelper.ReturnCount(_byAssemblyItem);

    public string ReturnTextForBase(int index) => ActionsHelper.ReturnText(_byBase, index);

    public string ReturnTextForHowMany(int index) => ActionsHelper.ReturnText(_byHowManyInput, index);

    public string ReturnTextForHowOften(int index) => ActionsHelper.ReturnText(_byHowOften, index);

    public string ReturnTextForQuanity() => ActionsHelper.ReturnText(_byHowManyInput);

    public string ReturnTextForTooltipDeleteAssemblyItemButton(int index) => ActionsHelper.ReturnText(_byTooltipDeleteAssemblyItemButton, index);

    public void SearchItem(string itemName)
    {
      ClickContentSearchInput();
      WaitHelper.PowerNap("small");
      ActionsHelper.SendKeys(_byContentSearchInput, itemName);
      ClickSearchItem();
    }

    public void SearchItemByIndex(string itemName, int index)
    {
      ClickContentSearchInputByIndex(index);
      WaitHelper.PowerNap("small");
      ActionsHelper.SendKeys(_byContentSearchInput, itemName, index);
      ClickSearchItemByIndex(index);
    }

    public void SelectContentSource(string source) => ActionsHelper.ClickOnEqualText(_byContentSource, source);

    public void SelectItemByCatalogNumber(string catalogNumber) => ActionsHelper.ClickOnEqualText(_byCatalogNumber, catalogNumber);
    public void SelectItemByItemType(string itemType) => ActionsHelper.ClickOnEqualText(_byitemType, itemType);
    public void SelectItemByCustomLibraryCatalogNumber(string catalogNumber) => ActionsHelper.ClickOnEqualText(_byCustomLibraryCatalogNumber, catalogNumber);

    public void ClickSidePanelDropdownArrow() => ActionsHelper.Click(_bySidePanelDropdownArrow);
    public void SearchItemSidePanel(string itemName)
    {
      ClickSidePanelContentSearchInput();
      WaitHelper.PowerNap("small");
      ActionsHelper.SendKeys(_bySidePanelContentSearchInput, itemName);
      ClickSidePanelSearchItem();
    }

    public void ClickSidePanelContentSearchInput() => ActionsHelper.Click(_bySidePanelContentSearchInput);

    public void ClickSidePanelSearchItem() => ActionsHelper.Click(_bySidePanelSearchItemButton);

    #endregion Methods
  }
}
