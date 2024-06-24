using MEP.automation.core;
using MEP.automation.core.Helpers;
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

    private By _byBillingAddress1 = By.Id("billingAddress1");
    private By _byBillingAddress2 = By.Id("billingAddress2");
    private By _byBillingCity = By.Id("billingCity");
    private By _byBillingCountry = By.CssSelector(".country-item");
    private By _byBillingCountryDropDownArrow = By.Id("dropDownBillingCountry");
    private By _byBillingCountryEntry = By.Id("inputBillingCountry");
    private By _byBillingPostalCode = By.Id("billingPostalCode");
    private By _byBillingState = By.CssSelector(".state-item");
    private By _byBillingStateDropDownArrow = By.Id("dropDownBillingState");
    private By _byBillingStateEntry = By.Id("inputBillingState");
    private By _byBomName = By.Id("bomName");
    private By _byBreadcrumbBom = By.CssSelector("a#bomName");
    private By _byButtonBack = By.Id("backToPreviousPage");
    private By _byButtonConfirmation = By.Id("modalSubmit");
    private By _byButtonDeleteItem = By.Id("deleteItem");
    private By _byButtonDeleteOrder = By.Id("deleteOrder");
    private By _byButtonSave = By.Id("saveButton");
    private By _byButtonSend = By.Id("sendButton");
    private By _byButtonSyncToErp = By.Id("btnSyncToERP");
    private By _byConfirmationPopUp = By.Id("modalContainer");
    private By _byContactEmail = By.CssSelector("[data-test-field='inputContactEmail']");
    private By _byDeliveryMethodDropDownArrow = By.Id("deliveryMethod");
    private By _byDeliveryMethodDropDownItem = By.CssSelector(".delivery-method-item");
    private By _byDeliveryMethodEntry = By.Id("inputDeliveryMethod");
    private By _byDigitalOrderStatus = By.Id("orderStatus");
    private By _byEmailOrderToSupplierCheckbox = By.Id("emailOrderToSupplierCheckbox");
    private By _byEmailOrderToSupplierCheckboxReady = By.CssSelector("#emailOrderToSupplierCheckbox[aria-checked='false']");
    private By _byErpSyncChipText = By.Id("chipText");
    private By _byGlCode = By.Id("glCode");
    private By _byInternalNote = By.Id("internalNotes");
    private By _byInvalidQuantityMessage = By.CssSelector(".dx-overlay-wrapper.dx-datagrid-invalid-message");
    private By _byItemDeleteDisabled = By.CssSelector("#deleteItem.btn-disabled");
    private By _byItemInputQuantity = By.Id("inputQuantity");
    private By _byItemQuantity = By.CssSelector("[data-test-field='quantity']");
    private By _byItemRowSelector = By.CssSelector(".row-selector.read-only-cell[role='gridcell']");
    private By _byItemsGridDescription = By.CssSelector("[data-test-field='componentName']");
    private By _byLastEditedBy = By.Id("editedByValue");
    private By _byLastEditElapsedTime = By.Id("timeAgoValue");
    private By _byOrderNumber = By.Id("purchaseOrderNumber");
    private By _byOrderStatus = By.Id("selectedStatus");
    private By _byOrderStatusDropdownArrow = By.CssSelector("#dropDownOrderStatus > div > span");
    private By _byOrderStatusDropdownList = By.CssSelector("#dropDownOrderStatus div[role='option']");
    private By _byProjectName = By.Id("projectName");
    private By _byRequiredDateInput = By.Id("inputRequiredByDate");
    private By _byRowSelected = By.CssSelector(".dx-selection");
    private By _bySameAddressAsBilling = By.Id("sameAddressCheckbox");
    private By _bySendOrderToastSuccess = By.Id("sendOrderToastSuccess");
    private By _bySupplierName = By.Id("supplierValue");
    private By _byTabInactive = By.CssSelector("[class='tab medium']");
    private By _byTabParent = By.CssSelector("modus-tabs");
    private By _byTotalOrderCost = By.Id("totalCostValue");
    private By _byTotalOrderQuantity = By.Id("totalQuantityValue");

    #endregion By Locators

    #region Methods

    public void CheckSameAddressAsBilling() => ActionsHelper.Click(_bySameAddressAsBilling);

    public void ClickBackButton() => ActionsHelper.Click(_byButtonBack);

    public void ClickBreadcrumbBom() => ActionsHelper.Click(_byBreadcrumbBom);

    public void ClickConfirmationButton() => ActionsHelper.Click(_byButtonConfirmation);

    public void ClickDeleteItemButton() => ActionsHelper.Click(_byButtonDeleteItem);

    public void ClickDeleteOrderButton() => ActionsHelper.Click(_byButtonDeleteOrder);

    public void ClickDeliveryDetailsTab() => ActionsHelper.ClickShadowRoot(_byTabParent, _byTabInactive);

    public void ClickEmailOrderToSupplierCheckbox() => ActionsHelper.Click(_byEmailOrderToSupplierCheckbox);

    public void ClickItemQuantity(int index) => ActionsHelper.Click(_byItemQuantity, index: index);

    public void ClickItemRow() => ActionsHelper.Click(_byItemRowSelector);

    public void ClickOrderDetailsTab() => ActionsHelper.ClickShadowRoot(_byTabParent, _byTabInactive);

    public void ClickOrderStatus(int index) => ActionsHelper.Click(_byOrderStatusDropdownList, index: index);

    public void ClickOrderStatusDropdown() => ActionsHelper.Click(_byOrderStatusDropdownArrow);
    public void ClickOrderSyncToErpButton() => ActionsHelper.Click(_byButtonSyncToErp);

    public void ClickSaveButton() => ActionsHelper.Click(_byButtonSave);

    public void ClickSendOrderButton() => ActionsHelper.Click(_byButtonConfirmation);

    public void EnterBillingAddress1(string address1)
    {
      ActionsHelper.Clear(_byBillingAddress1);
      ActionsHelper.SendKeys(_byBillingAddress1, address1);
    }

    public void EnterBillingAddress2(string address2)
    {
      ActionsHelper.Clear(_byBillingAddress2);
      ActionsHelper.SendKeys(_byBillingAddress2, address2);
    }

    public void EnterBillingCity(string city)
    {
      ActionsHelper.Clear(_byBillingCity);
      ActionsHelper.SendKeys(_byBillingCity, city);
    }

    public void EnterBillingCountry(string country)
    {
      ActionsHelper.Click(_byBillingCountryDropDownArrow);
      ActionsHelper.ClickOnEqualText(_byBillingCountry, country);
    }

    public void EnterBillingPostalCode(string postalCode)
    {
      ActionsHelper.Clear(_byBillingPostalCode);
      ActionsHelper.SendKeys(_byBillingPostalCode, postalCode);
    }

    public void EnterBillingState(string state)
    {
      ActionsHelper.Click(_byBillingStateDropDownArrow);
      ActionsHelper.ClickOnEqualText(_byBillingState, state);
    }

    public void EnterContactEmail(string email) => ActionsHelper.SendKeys(_byContactEmail, email + Keys.Enter);

    public void EnterDeliveryMethod(string method)
    {
      ActionsHelper.Click(_byDeliveryMethodDropDownArrow);
      ActionsHelper.ClickOnEqualText(_byDeliveryMethodDropDownItem, method);
    }

    public void EnterGlCode(string code) => ActionsHelper.SendKeys(_byGlCode, code);

    public void EnterInternalNote(string note) => ActionsHelper.SendKeys(_byInternalNote, note);

    public void EnterItemQuantity(string quantity) => ActionsHelper.SendKeys(_byItemInputQuantity, quantity + Keys.Enter, index: 0);

    public void EnterRequiredDate(string date) => ActionsHelper.SendKeys(_byRequiredDateInput, date);

    public string ReturnBillingAddress1(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byBillingAddress1, attributeValue);

    public string ReturnBillingAddress2(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byBillingAddress2, attributeValue);

    public string ReturnBillingCity(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byBillingCity, attributeValue);

    public string ReturnBillingCountry(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byBillingCountryEntry, attributeValue);

    public string ReturnBillingPostalCode(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byBillingPostalCode, attributeValue);

    public string ReturnBillingState(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byBillingStateEntry, attributeValue);
    public string ReturnBomName() => ActionsHelper.ReturnText(_byBomName);

    public string ReturnDeliveryMethod(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byDeliveryMethodEntry, attributeValue);

    public string ReturnDigitalOrderStatus() => ActionsHelper.ReturnText(_byDigitalOrderStatus);

    public string ReturnErpSyncText() => ActionsHelper.ReturnText(_byErpSyncChipText);

    public string ReturnInvalidQuantityMessage() => ActionsHelper.ReturnText(_byInvalidQuantityMessage);

    public int ReturnItemCount() => ActionsHelper.ReturnCount(_byItemRowSelector, Times.FIVE_SECONDS);
    public string ReturnLastEditElapsedTime() => ActionsHelper.ReturnText(_byLastEditElapsedTime);
    public string ReturnLastEditUsername() => ActionsHelper.ReturnText(_byLastEditedBy);
    public string ReturnOrderNumber() => ActionsHelper.ReturnText(_byOrderNumber);

    public string ReturnOrderStatus() => ActionsHelper.ReturnText(_byOrderStatus);
    public string ReturnProjectName() => ActionsHelper.ReturnText(_byProjectName);

    public string ReturnRequiredByDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byRequiredDateInput, attributeValue);
    public string ReturnSupplierName() => ActionsHelper.ReturnText(_bySupplierName);

    public string ReturnTotalCost() => ActionsHelper.ReturnText(_byTotalOrderCost);

    public string ReturnTotalQuantity() => ActionsHelper.ReturnText(_byTotalOrderQuantity);

    public void WaitUntilButtonDeleteItemVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonDeleteItem);

    public void WaitUntilConfirmationPopUpVisible() => WaitHelper.WaitUntilElementIsVisible(_byConfirmationPopUp);

    public void WaitUntilEmailOrderToSupplierCheckboxReady() => WaitHelper.WaitUntilElementIsVisible(_byEmailOrderToSupplierCheckboxReady);

    public void WaitUntilErpSyncSubmittedVisible() => WaitHelper.WaitUntilElementIsVisible(_byErpSyncChipText);

    public void WaitUntilItemDeleteDisabledVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemDeleteDisabled);

    public void WaitUntilItemDescriptionIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemsGridDescription);

    public void WaitUntilItemQuantityVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemQuantity);
    public void WaitUntilPurchaseOrderNumberVisible() => WaitHelper.WaitUntilElementIsVisible(_byOrderNumber);

    public void WaitUntilRowSelectedVisible() => WaitHelper.WaitUntilElementIsVisible(_byRowSelected);

    public void WaitUntilSendOrderToastSuccessInVisible() => WaitHelper.WaitUntilElementIsInvisible(_bySendOrderToastSuccess);

    public void WaitUntilSendOrderToastSuccessVisible() => WaitHelper.WaitUntilElementIsVisible(_bySendOrderToastSuccess);

    public void WaitUntilTotalOrderCostVisible() => WaitHelper.WaitUntilElementIsVisible(_byTotalOrderCost);

    #endregion Methods
  }
}
