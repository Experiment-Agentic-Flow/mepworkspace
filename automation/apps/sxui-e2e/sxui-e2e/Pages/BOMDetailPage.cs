using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class BOMDetailPage : BasePageModel
  {
    public BOMDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region Locators

    private By _alternateItemIcon = By.CssSelector("img[src='assets/shared/images/alternate-item.svg']");
    private By _bomDeleteItem = By.Id("bom-delete-item");
    private By _breadcrumbBOMName = By.Id("bomName");
    private By _breadcrumbDropdown = By.CssSelector(".breadcrumb-ellipsis-content");
    private By _breadcrumbDropdownItem = By.CssSelector(".breadcrumb-ellipsis-item");
    private By _breadcrumbNewBomName = By.Id("newBom");
    private By _breadcrumbProjectName = By.Id("projectName");
    private By _buttonAddItems = By.Id("bomOpenSearchPage");
    private By _buttonCopyItems = By.Id("copyText");
    private By _buttonCreateQuote = By.Id("bomOpenQuotePage");
    private By _buttonDisabled = By.CssSelector("#bom-get-supplier-prices.btn-disabled");
    private By _buttonEditBomLine = By.Id("editBomLineButton");
    private By _buttonGetPricesButton = By.Id("bom-get-supplier-pricesContainer");
    private By _buttonOrder = By.Id("bomOpenOrderPage");
    private By _buttonSaveEditBomItems = By.Id("btnEditProject");
    private By _checkbox = By.CssSelector(".dx-checkbox-icon");
    private By _checkboxChecked = By.CssSelector(".dx-checkbox-checked");
    private By _columnGrouping = By.Id("columnGroupingContainer");
    private By _editBomItemsCostCode = By.Id("costCode");
    private By _itemsSelected = By.Id("showItemsSelected");
    private By _kebabMenu = By.Id("moreActionsBtn");
    private By _modalButtonYesDelete = By.Id("modalSubmit");
    private By _numberOfOrders = By.CssSelector("[data-test-field='orders']");
    private By _scrollbar = By.CssSelector("[class='dx-scrollable-scroll-content']");
    private By _statusBackground = By.CssSelector(".status-background");
    private By _tabParent = By.CssSelector("modus-tabs");
    private By _updatingPricingPopup = By.Id("updatingPricing");

    #endregion Locators

    #region Modal Copy BOM Items locators

    private By _modalAssignToProjectDropDown = By.Id("dropDownAssignToProject");
    private By _modalAssignToProjectDropDownItem = By.CssSelector(".project-item");
    private By _modalBomDescription = By.Id("newBomDescription");
    private By _modalBomName = By.Id("newBomName");
    private By _modalBOMNameSearch = By.Id("bomNameSearchField");
    private By _modalButtonCopyItemsToBOMs = By.Id("copyBtn");
    private By _modalCheckbox = By.CssSelector("#allBomsGrid .dx-data-row .dx-checkbox-icon");
    private By _modalCreateBOMButton = By.Id("createBtn");
    private By _modalTabCreateNew = By.Id("createNewTab");

    #endregion Modal Copy BOM Items locators

    #region grid locators

    private By _gridCatalogNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _gridItemDescription = By.CssSelector("[data-test-field='description']");
    private By _gridManufacturerName = By.CssSelector("[data-test-field='manufacturerName']");
    private By _gridOrderedQuantity = By.CssSelector("[data-test-field='orderedQuantity']");
    private By _gridOutstandingQuantity = By.CssSelector("[data-test-field='outstandingQuantity']");
    private By _gridRequiredQuantity = By.CssSelector("[data-test-field='requiredQuantity']");
    private By _gridSupplierName = By.CssSelector("[data-test-field='supplierName']");
    private By _gridSupplierPrice = By.CssSelector("[data-test-field='supplierPrice']");

    #endregion grid locators

    #region Methods

    public void ClickAddNewItemsButton() => ActionsHelper.Click(_buttonAddItems);

    public void ClickBOMDeleteItemButton() => ActionsHelper.Click(_bomDeleteItem);

    public void ClickBreadcrumbDropdown() => ActionsHelper.Click(_breadcrumbDropdown);

    public void ClickBreadcrumbProjectName() => ActionsHelper.Click(_breadcrumbProjectName);

    public void ClickCheckbox(int index = 0) => ActionsHelper.Click(_checkbox, index: index);

    public void ClickCopyBomItemsCheckbox() => ActionsHelper.Click(_modalCheckbox);

    public void ClickCopyItemsToAnotherBomButton() => ActionsHelper.Click(_buttonCopyItems);

    public void ClickCopyItemsToBOMsButton() => ActionsHelper.Click(_modalButtonCopyItemsToBOMs);

    public void ClickCreateBOMButton() => ActionsHelper.Click(_modalCreateBOMButton);

    public void ClickCreateNewTab() => ActionsHelper.ClickShadowRoot(_tabParent, _modalTabCreateNew);

    public void ClickCreateQuoteButton() => ActionsHelper.Click(_buttonCreateQuote);
    public void ClickEditBomItemsSaveButton() => ActionsHelper.Click(_buttonSaveEditBomItems);

    public void ClickEditBomLineButton() => ActionsHelper.Click(_buttonEditBomLine);
    public void ClickGetPricesButton() => ActionsHelper.Click(_buttonGetPricesButton);

    public void ClickKebabMenu() => ActionsHelper.Click(_kebabMenu);

    public void ClickOrderButton() => ActionsHelper.Click(_buttonOrder);

    public void ClickYesDeleteButton() => ActionsHelper.Click(_modalButtonYesDelete);

    public void EnterAssignToProject(string project)
    {
      ActionsHelper.Click(_modalAssignToProjectDropDown);
      ActionsHelper.ClickOnEqualText(_modalAssignToProjectDropDownItem, project);
    }

    public void EnterBomName(string name) => ActionsHelper.SendKeys(_modalBomName, name);

    public void EnterBOMNameSearch(string name) => ActionsHelper.SendKeys(_modalBOMNameSearch, name);
    public void EnterCostCode(string costCode) => ActionsHelper.SendKeys(_editBomItemsCostCode, costCode);
    public void EnterDescription(string description) => ActionsHelper.SendKeys(_modalBomDescription, description);
    public bool IsAlternateItemIconVisible() => ActionsHelper.IsElementDisplayed(_alternateItemIcon);
    public void MoveScrollbarToRight(int[] coords) => ActionsHelper.MoveScrollbar(_scrollbar, coords);

    public string ReturnBOMName() => ActionsHelper.ReturnText(_breadcrumbBOMName);

    public string ReturnCatalogNumber(int index) => ActionsHelper.ReturnText(_gridCatalogNumber, index: index);

    public string ReturnItemCount() => ActionsHelper.ReturnText(_itemsSelected);

    public string ReturnItemDescription(int index=0) => ActionsHelper.ReturnText(_gridItemDescription, index: index);

    public string ReturnManufacturerName(int index) => ActionsHelper.ReturnText(_gridManufacturerName, index: index);

    public string ReturnNewBOMName() => ActionsHelper.ReturnText(_breadcrumbNewBomName);

    public string ReturnNumberOfOrders() => ActionsHelper.ReturnText(_numberOfOrders);

    public string ReturnOrderedQuantity(int index) => ActionsHelper.ReturnText(_gridOrderedQuantity, index: index);

    public string ReturnOutstandingQuantity(int index) => ActionsHelper.ReturnText(_gridOutstandingQuantity, index: index);

    public string ReturnProjectName() => ActionsHelper.ReturnText(_breadcrumbProjectName);

    public string ReturnProjectNameFromDropdown() => ActionsHelper.ReturnText(_breadcrumbDropdownItem);

    public string ReturnRequiredQuantity(int index=0) => ActionsHelper.ReturnText(_gridRequiredQuantity, index: index);

    public string ReturnSupplierName(int index= 0) => ActionsHelper.ReturnText(_gridSupplierName, index: index);

    public string ReturnSupplierPrice(int index=0) => ActionsHelper.ReturnText(_gridSupplierPrice, index: index);
    public void WaitUntilBOmDeleteItemButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_bomDeleteItem);

    public void WaitUntilBOMGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_columnGrouping);
    public void WaitUntilButtonDisabledInvisible() => WaitHelper.WaitUntilElementIsInvisible(_buttonDisabled);

    public void WaitUntilCheckboxChecked() => WaitHelper.WaitUntilElementIsVisible(_checkboxChecked);

    public void WaitUntilCheckBoxClickable() => WaitHelper.WaitUntilElementIsClickable(_checkbox);

    public void WaitUntilCheckBoxVisible() => WaitHelper.WaitUntilElementIsVisible(_checkbox);

    public void WaitUntilColumnGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_columnGrouping);

    public void WaitUntilCreateQuoteButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_buttonCreateQuote);

    public void WaitUntilGetPricesButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_buttonGetPricesButton);

    public void WaitUntilManufacturerVisible() => WaitHelper.WaitUntilElementIsVisible(_gridManufacturerName);

    public void WaitUntilStatusBackgroundInvisible() => WaitHelper.WaitUntilElementIsInvisible(_statusBackground);

    public void WaitUntilUpdatingPricingPopupInvisible() => WaitHelper.WaitUntilElementIsInvisible(_updatingPricingPopup);

    public void WaitUntilUpdatingPricingPopupVisible() => WaitHelper.WaitUntilElementIsVisible(_updatingPricingPopup);

    #endregion Methods
  }
}
