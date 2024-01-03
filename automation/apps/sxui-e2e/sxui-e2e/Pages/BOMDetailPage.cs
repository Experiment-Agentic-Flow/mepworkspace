using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class BOMDetailPage : BasePageModel
  {
    public BOMDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    public By ByAddItemsButton = By.Id("bomOpenSearchPage");
    public By ByBOMDeleteItem = By.Id("bom-delete-item");
    public By ByCheckbox = By.CssSelector(".dx-checkbox-icon");
    public By ByUpdatingPricingPopup = By.Id("updatingPricing");
    private By _byBOMName = By.Id("bomName");
    private By _byButtonDisabled = By.CssSelector("#bom-get-supplier-prices.btn-disabled");
    private By _byCatalogNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byColumnGrouping = By.Id("columnGroupingContainer");
    private By _byGetPricesButton = By.Id("bom-get-supplier-pricesContainer");
    private By _byItemDescription = By.CssSelector("[data-test-field='description']");
    private By _byItemsSelected = By.Id("showItemsSelected");
    private By _byManufacturerName = By.CssSelector("[data-test-field='manufacturerName']");
    private By _byNumberOfOrders = By.CssSelector("[data-test-field='orders']");
    private By _byOrderButton = By.Id("bomOpenOrderPage");
    private By _byOrderedQuantity = By.CssSelector("[data-test-field='orderedQuantity']");
    private By _byOutstandingQuantity = By.CssSelector("[data-test-field='outstandingQuantity']");
    private By _byProjectName = By.Id("projectName");
    private By _byRequiredQuantity = By.CssSelector("[data-test-field='requiredQuantity']");
    private By _byScrollbar = By.CssSelector("[class='dx-scrollable-scroll-content']");
    private By _byStatusBackground = By.CssSelector(".status-background");
    private By _bySupplierName = By.CssSelector("[data-test-field='supplierName']");
    private By _bySupplierPrice = By.CssSelector("[data-test-field='supplierPrice']");

    #endregion By Locators

    #region Methods

    public void ClickCheckbox() => ActionsHelper.Click(ByCheckbox, index: 0);

    public void ClickGetPricesButton() => ActionsHelper.Click(_byGetPricesButton);

    public void ClickOrderButton() => ActionsHelper.Click(_byOrderButton);

    public void MoveScrollbarToRight(int[] coords) => ActionsHelper.MoveScrollbar(_byScrollbar, coords);

    public string ReturnBOMName() => ActionsHelper.ReturnText(_byBOMName);

    public string ReturnCatalogNumber() => ActionsHelper.ReturnText(_byCatalogNumber);

    public string ReturnItemCount() => ActionsHelper.ReturnText(_byItemsSelected);

    public string ReturnItemDescription() => ActionsHelper.ReturnText(_byItemDescription);

    public string ReturnManufacturerName() => ActionsHelper.ReturnText(_byManufacturerName);

    public string ReturnNumberOfOrders() => ActionsHelper.ReturnText(_byNumberOfOrders);

    public string ReturnOrderedQuantity() => ActionsHelper.ReturnText(_byOrderedQuantity);

    public string ReturnOutstandingQuantity() => ActionsHelper.ReturnText(_byOutstandingQuantity);

    public string ReturnProjectName() => ActionsHelper.ReturnText(_byProjectName);

    public string ReturnRequiredQuantity() => ActionsHelper.ReturnText(_byRequiredQuantity);

    public string ReturnSupplierName() => ActionsHelper.ReturnText(_bySupplierName);

    public string ReturnSupplierPrice() => ActionsHelper.ReturnText(_bySupplierPrice);

    public void WaitUntilAddItemsButtonVisible() => WaitHelper.WaitUntilElementIsVisible(ByAddItemsButton);

    public void WaitUntilBOmDeleteItemButtonClickable() => WaitHelper.WaitUntilElementIsClickable(ByBOMDeleteItem);

    public void WaitUntilBOMGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_byColumnGrouping);

    public void WaitUntilButtonDisabledInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byButtonDisabled);

    public void WaitUntilCheckBoxClickable() => WaitHelper.WaitUntilElementIsClickable(ByCheckbox);

    public void WaitUntilCheckBoxVisible() => WaitHelper.WaitUntilElementIsVisible(ByCheckbox);

    public void WaitUntilColumnGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_byColumnGrouping);

    public void WaitUntilStatusBackgroundInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byStatusBackground);

    public void WaitUntilUpdatingPricingPopupInvisible() => WaitHelper.WaitUntilElementIsInvisible(ByUpdatingPricingPopup);

    #endregion Methods
  }
}
