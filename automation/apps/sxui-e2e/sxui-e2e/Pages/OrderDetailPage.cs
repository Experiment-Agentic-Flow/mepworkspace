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


    private By _byBillingAddress1 = By.Id("billingAddress1");
    private By _byBillingAddress2 = By.Id("billingAddress2");
    private By _byBillingCity = By.Id("billingCity");
    private By _byBillingCountryDropDownArrow = By.Id("dropDownBillingCountry");
    private By _byBillingPostalCode = By.Id("billingPostalCode");
    private By _byBillingStateDropDownArrow = By.Id("dropDownBillingState");
    private By _byDeliveryDetailsTab = By.Id("mat-tab-label-0-1");
    private By _byMyOrdersButton = By.Id("menuMyOrders");
    private By _byOrderNumber = By.Id("purchaseOrderNumber");
    private By _byRequiredDateInput = By.Id("inputRequiredByDate");
    private By _bySameAddressAsBilling = By.Id("sameAddressCheckbox");
    private By _bySaveButton = By.Id("saveOrderButton");

    #endregion

    #region Methods

    public void ClickBillingCountryDropDownArrow() => ActionsHelper.Click(_byBillingCountryDropDownArrow);

    public void ClickBillingStateDropDownArrow() => ActionsHelper.Click(_byBillingStateDropDownArrow);

    public void ClickDeliveryDetailsTab() => ActionsHelper.Click(_byDeliveryDetailsTab);

    public void ClickMyOrdersButton() => ActionsHelper.Click(_byMyOrdersButton);

    public void CheckSameAddressAsBilling() => ActionsHelper.Click(_bySameAddressAsBilling);

    public void ClickSaveButton() => ActionsHelper.Click(_bySaveButton);

    public void EnterBillingAddress1(string address1) => ActionsHelper.SendKeys(_byBillingAddress1, address1);

    public void EnterBillingAddress2(string address2) => ActionsHelper.SendKeys(_byBillingAddress2, address2);

    public void EnterBillingCity(string city) => ActionsHelper.SendKeys(_byBillingCity, city);

    public void EnterBillingPostalCode(string postalCode) => ActionsHelper.SendKeys(_byBillingPostalCode, postalCode);

    public void EnterRequiredDate(string date) => ActionsHelper.SendKeys(_byRequiredDateInput, date);

    public string ReturnOrderNumber() => ActionsHelper.ReturnText(_byOrderNumber);

    #endregion

  }
}
