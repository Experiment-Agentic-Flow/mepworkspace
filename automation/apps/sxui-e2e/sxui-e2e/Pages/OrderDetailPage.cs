using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class OrderDetailPage : BasePageModel
  {
    public OrderDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byBillingAddress = By.Id("billingAddress");
    private By _byBillingAddress1 = By.Id("billingAddress1");
    private By _byBillingAddress2 = By.Id("billingAddress2");
    private By _byBillingCity = By.Id("billingCity");
    private By _byBillingCountryDropDownArrow = By.Id("dropDownBillingCountry");
    private By _byBillingCountryItem = By.CssSelector(".country-item");
    private By _byBillingPostalCode = By.Id("billingPostalCode");
    private By _byBillingStateDropDownArrow = By.Id("dropDownBillingState");
    private By _byConfirmDeleteButton = By.Id("modalSubmit");
    private By _byContactEmail = By.CssSelector("[data-test-field='inputContactEmail']");
    private By _byDeleteIcon = By.Id("deleteOrder");
    private By _byDeliveryDetailsTab = By.Id("mat-tab-label-0-1");
    private By _byDigitalOrderStatus = By.Id("orderStatus");
    private By _byEmailOrderToSupplierCheckbox = By.Id("emailOrderToSupplierCheckbox");
    private By _byItemQuantity = By.Id("quantity");
    private By _byItemInputQuantity = By.Id("inputQuantity");
    private By _byMyOrdersButton = By.Id("menuMyOrders");
    private By _byOrderDetailsTab = By.Id("mat-tab-label-0-0");
    private By _byOrderNumber = By.Id("purchaseOrderNumber");
    private By _byOrderStatus = By.Id("selectedStatus");
    private By _byRequiredDateInput = By.Id("inputRequiredByDate");
    private By _bySameAddressAsBilling = By.Id("sameAddressCheckbox");
    private By _bySaveButton = By.Id("saveOrderButton");
    private By _bySendOrderButton = By.Id("sendOrderButton");
    private By _byShippingAddress = By.Id("shippingAddress");
    private By _byTotalOrderCost = By.Id("totalCostValue");

    #endregion

    #region Methods

    public void ClickBillingCountryDropDownArrow() => ActionsHelper.Click(_byBillingCountryDropDownArrow);

    public void ClickBillingStateDropDownArrow() => ActionsHelper.Click(_byBillingStateDropDownArrow);

    public void ClickConfirmDeleteButton() => ActionsHelper.Click(_byConfirmDeleteButton);

    public void ClickCountry(string country) => ActionsHelper.ClickOnEqualText(_byBillingCountryItem, country);

    public void ClickDeleteIcon() => ActionsHelper.Click(_byDeleteIcon);

    public void ClickDeliveryDetailsTab() => ActionsHelper.Click(_byDeliveryDetailsTab);

    public void ClickEmailOrderToSupplierCheckbox() => ActionsHelper.Click(_byEmailOrderToSupplierCheckbox);

    public void ClickItemQuantity() => ActionsHelper.Click(_byItemQuantity);

    public void ClickMyOrdersButton() => ActionsHelper.Click(_byMyOrdersButton);

    public void ClickOrderDetailsTab() => ActionsHelper.Click(_byOrderDetailsTab);

    public void CheckSameAddressAsBilling() => ActionsHelper.Click(_bySameAddressAsBilling);

    public void ClickSaveButton() => ActionsHelper.Click(_bySaveButton);

    public void ClickSendOrderButton() => ActionsHelper.Click(_bySendOrderButton);

    public void EnterBillingAddress(string address) => ActionsHelper.SendKeys(_byBillingAddress, address);

    public void EnterBillingAddress1(string address1) => ActionsHelper.SendKeys(_byBillingAddress1, address1);

    public void EnterBillingAddress2(string address2) => ActionsHelper.SendKeys(_byBillingAddress2, address2);

    public void EnterBillingCity(string city) => ActionsHelper.SendKeys(_byBillingCity, city);

    public void EnterBillingPostalCode(string postalCode) => ActionsHelper.SendKeys(_byBillingPostalCode, postalCode);

    public void EnterContactEmail(string email) => ActionsHelper.SendKeys(_byContactEmail, email + Keys.Enter);

    public void EnterItemQuantity(string quantity) => ActionsHelper.SendKeys(_byItemInputQuantity, quantity + Keys.Enter, index: 0);   

    public void EnterRequiredDate(string date) => ActionsHelper.SendKeys(_byRequiredDateInput, date);

    public void EnterShippingAddress(string shippingAddress) => ActionsHelper.SendKeys(_byShippingAddress, shippingAddress);

    public string ReturnOrderNumber() => ActionsHelper.ReturnText(_byOrderNumber);

    public string ReturnDigitalOrderStatus() => ActionsHelper.ReturnText(_byDigitalOrderStatus, elementType: "notClickable");

    public string ReturnOrderStatus() => ActionsHelper.ReturnText(_byOrderStatus);

    public string ReturnRequiredByDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byRequiredDateInput, attributeValue);

    public void WaitUntilTotalOrderCostVisible() => WaitHelper.WaitUntilElementIsVisible(_byTotalOrderCost);

    #endregion

  }
}
