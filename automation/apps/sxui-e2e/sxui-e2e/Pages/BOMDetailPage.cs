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

    private By _byBomDeleteItem = By.Id("bom-delete-item");
    private By _byBreadcrumbBOMName = By.Id("bomName");
    private By _byBreadcrumbDropdown = By.CssSelector(".breadcrumb-ellipsis-content");
    private By _byBreadcrumbDropdownItem = By.CssSelector(".breadcrumb-ellipsis-item");
    private By _byBreadcrumbProjectName = By.Id("projectName");
    private By _byButtonAddItems = By.Id("bomOpenSearchPage");
    private By _byButtonClose = By.Id("modalCancel");
    private By _byButtonCopyItems = By.Id("copyItems");
    private By _byButtonCreateQuote = By.Id("bomOpenQuotePage");
    private By _byButtonDisabled = By.CssSelector("#bom-get-supplier-prices.btn-disabled");
    private By _byButtonGetPricesButton = By.Id("bom-get-supplier-pricesContainer");
    private By _byButtonOrder = By.Id("bomOpenOrderPage");
    private By _byCheckbox = By.CssSelector(".dx-checkbox-icon");
    private By _byCheckboxChecked = By.CssSelector(".dx-checkbox-checked");
    private By _byColumnGrouping = By.Id("columnGroupingContainer");
    private By _byItemsSelected = By.Id("showItemsSelected");
    private By _byKebabMenu = By.Id("kebabMenu");
    private By _byModalButtonYesDelete = By.Id("modalSubmit");
    private By _byNumberOfOrders = By.CssSelector("[data-test-field='orders']");
    private By _byScrollbar = By.CssSelector("[class='dx-scrollable-scroll-content']");
    private By _byStatusBackground = By.CssSelector(".status-background");
    private By _byUpdatingPricingPopup = By.Id("updatingPricing");

    #endregion Locators

    #region grid locators

    private By _byGridFieldCatalogNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byGridFieldItemDescription = By.CssSelector("[data-test-field='description']");
    private By _byGridFieldManufacturerName = By.CssSelector("[data-test-field='manufacturerName']");
    private By _byGridFieldOrderedQuantity = By.CssSelector("[data-test-field='orderedQuantity']");
    private By _byGridFieldOutstandingQuantity = By.CssSelector("[data-test-field='outstandingQuantity']");
    private By _byGridFieldRequiredQuantity = By.CssSelector("[data-test-field='requiredQuantity']");
    private By _byGridFieldSupplierName = By.CssSelector("[data-test-field='supplierName']");
    private By _byGridFieldSupplierPrice = By.CssSelector("[data-test-field='supplierPrice']");

    #endregion grid locators

    #region Methods

    public void ClickAddNewItemsButton() => ActionsHelper.Click(_byButtonAddItems);

    public void ClickBOMDeleteItemButton() => ActionsHelper.Click(_byBomDeleteItem);

    public void ClickBreadcrumbDropdown() => ActionsHelper.Click(_byBreadcrumbDropdown);

    public void ClickCheckbox(int index = 0) => ActionsHelper.Click(_byCheckbox, index: index);

    public void ClickCloseButton() => ActionsHelper.Click(_byButtonClose);

    public void ClickCopyItemsToAnotherBomButton() => ActionsHelper.Click(_byButtonCopyItems);

    public void ClickCreateQuoteButton() => ActionsHelper.Click(_byButtonCreateQuote);

    public void ClickGetPricesButton() => ActionsHelper.Click(_byButtonGetPricesButton);

    public void ClickKebabMenu() => ActionsHelper.Click(_byKebabMenu);

    public void ClickOrderButton() => ActionsHelper.Click(_byButtonOrder);

    public void ClickYesDeleteButton() => ActionsHelper.Click(_byModalButtonYesDelete);

    public void MoveScrollbarToRight(int[] coords) => ActionsHelper.MoveScrollbar(_byScrollbar, coords);

    public string ReturnBOMName() => ActionsHelper.ReturnText(_byBreadcrumbBOMName);

    public string ReturnCatalogNumber(int index) => ActionsHelper.ReturnText(_byGridFieldCatalogNumber, index: index);

    public string ReturnItemCount() => ActionsHelper.ReturnText(_byItemsSelected);

    public string ReturnItemDescription(int index) => ActionsHelper.ReturnText(_byGridFieldItemDescription, index: index);

    public string ReturnManufacturerName(int index) => ActionsHelper.ReturnText(_byGridFieldManufacturerName, index: index);

    public string ReturnNumberOfOrders() => ActionsHelper.ReturnText(_byNumberOfOrders);

    public string ReturnOrderedQuantity(int index) => ActionsHelper.ReturnText(_byGridFieldOrderedQuantity, index: index);

    public string ReturnOutstandingQuantity(int index) => ActionsHelper.ReturnText(_byGridFieldOutstandingQuantity, index: index);

    public string ReturnProjectName() => ActionsHelper.ReturnText(_byBreadcrumbProjectName);

    public string ReturnProjectNameFromDropdown() => ActionsHelper.ReturnText(_byBreadcrumbDropdownItem);

    public string ReturnRequiredQuantity(int index) => ActionsHelper.ReturnText(_byGridFieldRequiredQuantity, index: index);

    public string ReturnSupplierName() => ActionsHelper.ReturnText(_byGridFieldSupplierName);

    public string ReturnSupplierPrice() => ActionsHelper.ReturnText(_byGridFieldSupplierPrice);

    public void WaitUntilAddItemsButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonAddItems);

    public void WaitUntilBOmDeleteItemButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byBomDeleteItem);

    public void WaitUntilBOMGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_byColumnGrouping);

    public void WaitUntilButtonDisabledInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byButtonDisabled);

    public void WaitUntilCheckboxChecked() => WaitHelper.WaitUntilElementIsVisible(_byCheckboxChecked);

    public void WaitUntilCheckBoxClickable() => WaitHelper.WaitUntilElementIsClickable(_byCheckbox);

    public void WaitUntilCheckBoxVisible() => WaitHelper.WaitUntilElementIsVisible(_byCheckbox);

    public void WaitUntilColumnGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_byColumnGrouping);

    public void WaitUntilCreateQuoteButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byButtonCreateQuote);

    public void WaitUntilGetPricesButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byButtonGetPricesButton);

    public void WaitUntilGetPricesButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonGetPricesButton);

    public void WaitUntilManufacturerVisible() => WaitHelper.WaitUntilElementIsVisible(_byGridFieldManufacturerName);

    public void WaitUntilStatusBackgroundInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byStatusBackground);

    public void WaitUntilUpdatingPricingPopupInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byUpdatingPricingPopup);

    public void WaitUntilUpdatingPricingPopupVisible() => WaitHelper.WaitUntilElementIsVisible(_byUpdatingPricingPopup);

    #endregion Methods
  }
}
