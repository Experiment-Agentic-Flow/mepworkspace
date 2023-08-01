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

    private By _byBOMComponentIdGouping = By.Id("bomComponentIdGrouping");
    private By _byButtonDisabled = By.CssSelector("#bom-get-supplier-prices.btn-disabled");
    private By _byCheckbox = By.CssSelector(".dx-checkbox-icon");
    private By _byColumnGrouping = By.Id("columnGrouping");
    private By _byGetPricesButton = By.Id("bom-get-supplier-pricesContainer");
    private By _byNumberOfOrders = By.CssSelector("[data-test-field='orders']");
    private By _byOrderButton = By.Id("bom-open-order-page");
    private By _byOrderedQuantity = By.CssSelector("[data-test-field='orderedQuantity']");
    private By _byOutstandingQuantity = By.CssSelector("[data-test-field='outstandingQuantity']");
    private By _byRequiredQuantity = By.CssSelector("[data-test-field='requiredQuantity']");
    private By _bySupplierName = By.CssSelector("[data-test-field='supplierName']");
    private By _bySupplierPrice = By.CssSelector("[data-test-field='supplierPrice']");

    #endregion By Locators

    #region Methods

    public void ClickCheckbox() => ActionsHelper.Click(_byCheckbox, index: 0);

    public void ClickGetPricesButton() => ActionsHelper.Click(_byGetPricesButton);

    public void ClickOrderButton() => ActionsHelper.Click(_byOrderButton);

    public string ReturnNumberOfOrders() => ActionsHelper.ReturnText(_byNumberOfOrders);

    public string ReturnOrderedQuantity() => ActionsHelper.ReturnText(_byOrderedQuantity);

    public string ReturnOutstandingQuantity() => ActionsHelper.ReturnText(_byOutstandingQuantity);

    public string ReturnRequiredQuantity() => ActionsHelper.ReturnText(_byRequiredQuantity);

    public string ReturnSupplierName() => ActionsHelper.ReturnText(_bySupplierName);

    public string ReturnSupplierPrice() => ActionsHelper.ReturnText(_bySupplierPrice);

    public void WaitUntilBOMGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_byBOMComponentIdGouping);

    public void WaitUntilButtonDisabledInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byButtonDisabled);

    public void WaitUntilCheckBoxVisible() => WaitHelper.WaitUntilElementIsVisible(_byCheckbox);

    public void WaitUntilColumnGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_byColumnGrouping);

    #endregion Methods
  }
}
