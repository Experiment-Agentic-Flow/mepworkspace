using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class OrderDetailPage : BasePageModel
  {
    public OrderDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _billingAddress1 = By.Id("billingAddress1");
    private By _billingAddress2 = By.Id("billingAddress2");
    private By _billingCity = By.Id("billingCity");
    private By _billingCountry = By.CssSelector(".country-item");
    private By _billingCountryDropDownArrow = By.Id("dropDownBillingCountry");
    private By _billingCountryEntry = By.Id("inputBillingCountry");
    private By _billingPostalCode = By.Id("billingPostalCode");
    private By _billingState = By.CssSelector(".state-item");
    private By _billingStateDropDownArrow = By.Id("dropDownBillingState");
    private By _billingStateEntry = By.Id("inputBillingState");
    private By _breadcrumbBom = By.CssSelector("a#bomName");
    private By _buttonConfirmation = By.Id("modalSubmit");
    private By _buttonDeleteItem = By.Id("deleteItem");
    private By _buttonDeleteOrder = By.Id("deleteOrder");
    private By _buttonSave = By.Id("saveButton");
    private By _buttonSend = By.Id("sendButton");
    private By _confirmationPopUp = By.Id("modalContainer");
    private By _contactEmail = By.CssSelector("[data-test-field='inputContactEmail']");
    private By _deliveryMethodDropDownArrow = By.Id("deliveryMethod");
    private By _deliveryMethodDropDownItem = By.CssSelector(".delivery-method-item");
    private By _deliveryMethodEntry = By.Id("inputDeliveryMethod");
    private By _digitalOrderStatus = By.Id("orderStatus");
    private By _emailOrderToSupplierCheckbox = By.Id("emailOrderToSupplierCheckbox");
    private By _emailOrderToSupplierCheckboxReady = By.CssSelector("#emailOrderToSupplierCheckbox[aria-checked='false']");
    private By _internalNote = By.Id("internalNotes");
    private By _invalidQuantityMessage = By.CssSelector(".dx-overlay-wrapper.dx-datagrid-invalid-message");
    private By _itemDeleteDisabled = By.CssSelector("#deleteItem.btn-disabled");
    private By _itemInputQuantity = By.Id("inputQuantity");
    private By _itemQuantity = By.CssSelector("[data-test-field='quantity']");
    private By _itemRowSelector = By.CssSelector(".row-selector.read-only-cell[role='gridcell']");
    private By _orderNumber = By.Id("purchaseOrderNumber");
    private By _orderStatus = By.Id("selectedStatus");
    private By _requiredDateInput = By.Id("inputRequiredByDate");
    private By _rowSelected = By.CssSelector(".dx-selection");
    private By _sameAddressAsBilling = By.Id("sameAddressCheckbox");
    private By _sendOrderToastSuccess = By.Id("sendOrderToastSuccess");
    private By _sendQuoteToastSuccess = By.Id("sendQuoteToastSuccess");
    private By _tabDeliveryDetails = By.CssSelector(".mat-tab-label[aria-posinset='2']");
    private By _tabOrderDetails = By.CssSelector(".mat-tab-label[aria-posinset='1']");
    private By _totalOrderCost = By.Id("totalCostValue");
    private By _totalOrderQuantity = By.Id("totalQuantityValue");

    #endregion By Locators

    #region Methods

    public void CheckSameAddressAsBilling() => ActionsHelper.Click(_sameAddressAsBilling);

    public void ClickBreadcrumbBom() => ActionsHelper.Click(_breadcrumbBom);

    public void ClickConfirmationButton() => ActionsHelper.Click(_buttonConfirmation);

    public void ClickDeleteItemButton() => ActionsHelper.Click(_buttonDeleteItem);

    public void ClickDeleteOrderButton() => ActionsHelper.Click(_buttonDeleteOrder);

    public void ClickDeliveryDetailsTab() => ActionsHelper.Click(_tabDeliveryDetails);

    public void ClickEmailOrderToSupplierCheckbox() => ActionsHelper.Click(_emailOrderToSupplierCheckbox);

    public void ClickItemQuantity(int index) => ActionsHelper.Click(_itemQuantity, index: index);

    public void ClickItemRow() => ActionsHelper.Click(_itemRowSelector);

    public void ClickOrderDetailsTab() => ActionsHelper.Click(_tabOrderDetails);

    public void ClickSaveButton() => ActionsHelper.Click(_buttonSave);

    public void ClickSendOrderButton() => ActionsHelper.Click(_buttonSend);

    public void EnterBillingAddress1(string address1)
    {
      ActionsHelper.Clear(_billingAddress1);
      ActionsHelper.SendKeys(_billingAddress1, address1);
    }

    public void EnterBillingAddress2(string address2)
    {
      ActionsHelper.Clear(_billingAddress2);
      ActionsHelper.SendKeys(_billingAddress2, address2);
    }

    public void EnterBillingCity(string city)
    {
      ActionsHelper.Clear(_billingCity);
      ActionsHelper.SendKeys(_billingCity, city);
    }

    public void EnterBillingCountry(string country)
    {
      ActionsHelper.Click(_billingCountryDropDownArrow);
      ActionsHelper.ClickOnEqualText(_billingCountry, country);
    }

    public void EnterBillingPostalCode(string postalCode)
    {
      ActionsHelper.Clear(_billingPostalCode);
      ActionsHelper.SendKeys(_billingPostalCode, postalCode);
    }

    public void EnterBillingState(string state)
    {
      ActionsHelper.Click(_billingStateDropDownArrow);
      ActionsHelper.ClickOnEqualText(_billingState, state);
    }

    public void EnterContactEmail(string email) => ActionsHelper.SendKeys(_contactEmail, email + Keys.Enter);

    public void EnterDeliveryMethod(string method)
    {
      ActionsHelper.Click(_deliveryMethodDropDownArrow);
      ActionsHelper.ClickOnEqualText(_deliveryMethodDropDownItem, method);
    }

    public void EnterInternalNote(string note) => ActionsHelper.SendKeys(_internalNote, note);

    public void EnterItemQuantity(string quantity) => ActionsHelper.SendKeys(_itemInputQuantity, quantity + Keys.Enter, index: 0);

    public void EnterRequiredDate(string date) => ActionsHelper.SendKeys(_requiredDateInput, date);

    public string ReturnBillingAddress1(string attributeValue) => ActionsHelper.ReturnAttributeValue(_billingAddress1, attributeValue);

    public string ReturnBillingAddress2(string attributeValue) => ActionsHelper.ReturnAttributeValue(_billingAddress2, attributeValue);

    public string ReturnBillingCity(string attributeValue) => ActionsHelper.ReturnAttributeValue(_billingCity, attributeValue);

    public string ReturnBillingCountry(string attributeValue) => ActionsHelper.ReturnAttributeValue(_billingCountryEntry, attributeValue);

    public string ReturnBillingPostalCode(string attributeValue) => ActionsHelper.ReturnAttributeValue(_billingPostalCode, attributeValue);

    public string ReturnBillingState(string attributeValue) => ActionsHelper.ReturnAttributeValue(_billingStateEntry, attributeValue);

    public string ReturnDeliveryMethod(string attributeValue) => ActionsHelper.ReturnAttributeValue(_deliveryMethodEntry, attributeValue);

    public string ReturnDigitalOrderStatus() => ActionsHelper.ReturnText(_digitalOrderStatus);

    public string ReturnInvalidQuantityMessage() => ActionsHelper.ReturnText(_invalidQuantityMessage);

    public int ReturnItemCount() => ActionsHelper.ReturnCount(_itemRowSelector, Times.FIVE_SECONDS);

    public string ReturnOrderNumber() => ActionsHelper.ReturnText(_orderNumber);

    public string ReturnOrderStatus() => ActionsHelper.ReturnText(_orderStatus);

    public string ReturnRequiredByDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_requiredDateInput, attributeValue);

    public string ReturnTotalCost() => ActionsHelper.ReturnText(_totalOrderCost);

    public string ReturnTotalQuantity() => ActionsHelper.ReturnText(_totalOrderQuantity);

    public void WaitUntilConfirmationPopUpVisible() => WaitHelper.WaitUntilElementIsVisible(_confirmationPopUp);

    public void WaitUntilEmailOrderToSupplierCheckboxReady() => WaitHelper.WaitUntilElementIsVisible(_emailOrderToSupplierCheckboxReady);

    public void WaitUntilItemDeleteDisabledVisible() => WaitHelper.WaitUntilElementIsVisible(_itemDeleteDisabled);

    public void WaitUntilItemQuantityVisible() => WaitHelper.WaitUntilElementIsVisible(_itemQuantity);

    public void WaitUntilPurchaseOrderNumberVisible() => WaitHelper.WaitUntilElementIsVisible(_orderNumber);

    public void WaitUntilRowSelectedVisible() => WaitHelper.WaitUntilElementIsVisible(_rowSelected);

    public void WaitUntilSendOrderToastSuccessInVisible() => WaitHelper.WaitUntilElementIsInvisible(_sendOrderToastSuccess);

    public void WaitUntilSendQuoteToastSuccessInVisible() => WaitHelper.WaitUntilElementIsInvisible(_sendQuoteToastSuccess);

    public void WaitUntilTotalOrderCostVisible() => WaitHelper.WaitUntilElementIsVisible(_totalOrderCost);

    #endregion Methods
  }
}
