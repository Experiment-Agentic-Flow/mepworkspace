using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

// ReSharper disable IdentifierTypo
// ReSharper disable ClassNeverInstantiated.Global
// ReSharper disable InconsistentNaming
// ReSharper disable StringLiteralTypo

namespace sxui_e2e.Pages;

public class QuoteDetailsPage : BasePageModel
{
  public QuoteDetailsPage(WebDriverManager webDriverManager) : base(webDriverManager)
  {
  }

  #region Locators

  private readonly By _bomName = By.Id("bomName");
  private readonly By _buttonDelete = By.Id("deleteOrder");
  private readonly By _buttonSave = By.Id("saveButton");
  private readonly By _buttonSendQuote = By.Id("sendButton");
  private readonly By _checkBox = By.CssSelector(".dx-checkbox-icon");
  private readonly By _contactEmail = By.CssSelector("[data-test-field='inputContactEmail']");
  private readonly By _costCode = By.CssSelector("[data-test-header='costCode']");
  private readonly By _description = By.CssSelector("[data-test-header='componentName']");
  private readonly By _gridCostCode = By.CssSelector("[data-test-field='costCode']");
  private readonly By _gridDescription = By.CssSelector("[data-test-field='componentName']");
  private readonly By _gridPrice = By.CssSelector("[data-test-field='requestPricing.totalPrice']");
  private readonly By _gridQuantity = By.CssSelector("[data-test-field='quantity']");
  private readonly By _gridSize = By.CssSelector("[data-test-field='size']");
  private readonly By _modalButtonYes = By.Id("modalSubmit");
  private readonly By _orderDetailsHeader = By.Id("orderDetailsHeader");
  private readonly By _orderItemsTitle = By.Id("order-items-title");
  private readonly By _projectName = By.Id("projectName");
  private readonly By _quantity = By.CssSelector("[data-test-header='requestPricing.quantity']");
  private readonly By _quoteNumber = By.Id("purchaseOrderNumber");
  private readonly By _quoteRow = By.ClassName("component-name-cell");
  private readonly By _quoteStatus = By.Id("dropDownOrderStatus");
  private readonly By _size = By.CssSelector("[data-test-header='size']");
  private readonly By _supplier = By.CssSelector(".supplier-item");
  private readonly By _supplierDropDownArrow = By.ClassName("dx-dropdowneditor-icon");
  private readonly By _totalPrice = By.CssSelector("[data-test-header='requestPricing.totalPrice']");
  private readonly By _totalQuantity = By.Id("totalQuantityValue");

  #endregion Locators

  public void CheckEmailQuoteToSupplier() => ActionsHelper.Click(_checkBox);

  public void ClickDeleteButton() => ActionsHelper.Click(_buttonDelete);

  public void ClickModalYesButton() => ActionsHelper.Click(_modalButtonYes);

  public void ClickSendQuote() => ActionsHelper.Click(_buttonSendQuote);

  public void EnterContactEmail(string email) => ActionsHelper.SendKeys(_contactEmail, email + Keys.Enter);

  public string ReturnBomName() => ActionsHelper.ReturnText(_bomName);

  public string ReturnCostCode(int index = 0) => ActionsHelper.ReturnText(_gridCostCode, index);

  public string ReturnCostCodeHeader() => ActionsHelper.ReturnText(_costCode);

  public string ReturnDescription(int index = 0) => ActionsHelper.ReturnText(_gridDescription, index);

  public string ReturnDescriptionHeader() => ActionsHelper.ReturnText(_description);

  public string ReturnItemCount() => ActionsHelper.ReturnCount(_quoteRow).ToString();

  public string ReturnOrderItemsTitle() => ActionsHelper.ReturnText(_orderItemsTitle);

  public string ReturnPrice(int index = 0) => ActionsHelper.ReturnText(_gridPrice, index);

  public string ReturnProjectName() => ActionsHelper.ReturnText(_projectName);

  public string ReturnQuantity(int index = 0) => ActionsHelper.ReturnText(_gridQuantity, index);

  public string ReturnQuantityHeader() => ActionsHelper.ReturnText(_quantity);

  public string ReturnQuoteDetailsHeader() => ActionsHelper.ReturnText(_orderDetailsHeader);

  public string ReturnQuoteNumber() => ActionsHelper.ReturnText(_quoteNumber);

  public string ReturnSize(int index = 0) => ActionsHelper.ReturnText(_gridSize, index);

  public string ReturnSizeHeader() => ActionsHelper.ReturnText(_size);

  public string ReturnStatus() => ActionsHelper.ReturnText(_quoteStatus);

  public string ReturnTotalPriceHeader() => ActionsHelper.ReturnText(_totalPrice);

  public string ReturnTotalQuantity() => ActionsHelper.ReturnText(_totalQuantity);

  public void SelectSupplier(string supplier)
  {
    ActionsHelper.Click(_supplierDropDownArrow);
    ActionsHelper.ClickOnEqualText(_supplier, supplier);
  }

  public void WaitForConfirmationDialog() => WaitHelper.WaitUntilElementIsVisible(_modalButtonYes);

  public void WaitUntilSaveButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_buttonSave);
}
