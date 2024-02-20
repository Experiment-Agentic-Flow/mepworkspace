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

  private readonly By _byBomName = By.Id("bomName");
  private readonly By _byButtonDelete = By.Id("deleteOrder");
  private readonly By _byButtonSave = By.Id("saveButton");
  private readonly By _byButtonSendQuote = By.Id("sendButton");
  private readonly By _byCheckBox = By.CssSelector(".dx-checkbox-icon");
  private readonly By _byComponentName = By.CssSelector("[data-test-field='componentName']");
  private readonly By _byContactEmail = By.CssSelector("[data-test-field='inputContactEmail']");
  private readonly By _byCostCode = By.CssSelector("[data-test-header='costCode']");
  private readonly By _byCostCodeValue = By.CssSelector("[data-test-field='costCode']");
  private readonly By _byCreateQuoteButton = By.Id("bomOpenQuotePage");
  private readonly By _byDescription = By.CssSelector("[data-test-header='componentName']");
  private readonly By _byGridCostCode = By.CssSelector("[data-test-field='costCode']");
  private readonly By _byGridDescription = By.CssSelector("[data-test-field='componentName']");
  private readonly By _byGridPrice = By.CssSelector("[data-test-field='requestPricing.totalPrice']");
  private readonly By _byGridQuantity = By.CssSelector("[data-test-field='quantity']");
  private readonly By _byGridSize = By.CssSelector("[data-test-field='size']");
  private readonly By _byModalButtonYes = By.Id("modalSubmit");
  private readonly By _byOrderDetailsHeader = By.Id("orderDetailsHeader");
  private readonly By _byOrderItemsTitle = By.Id("order-items-title");
  private readonly By _byPrice = By.CssSelector("[data-test-header='requestPricing.totalPrice']");
  private readonly By _byPriceValue = By.CssSelector("[data-test-field='requestPricing.totalPrice']");
  private readonly By _byProjectName = By.Id("projectName");
  private readonly By _byQuantity = By.CssSelector("[data-test-header='requestPricing.quantity']");
  private readonly By _byQuantityValue = By.CssSelector("[data-test-field='quantity']");
  private readonly By _byQuoteNumber = By.Id("purchaseOrderNumber");
  private readonly By _byQuoteRow = By.ClassName("component-name-cell");
  private readonly By _byQuoteStatus = By.Id("dropDownOrderStatus");
  private readonly By _bySaveButton = By.Id("saveButton");
  private readonly By _bySendQuoteButton = By.Id("sendButton");
  private readonly By _bySize = By.CssSelector("[data-test-header='size']");
  private readonly By _bySizeValue = By.CssSelector("[data-test-field='size']");
  private readonly By _bySubmitQuoteButton = By.Id("modalSubmit");
  private readonly By _bySupplier = By.CssSelector(".supplier-item");
  private readonly By _bySupplierDropDownArrow = By.ClassName("dx-dropdowneditor-icon");
  private readonly By _byToastSuccessElement = By.CssSelector(".dx-toast-success");
  private readonly By _byTotalPrice = By.CssSelector("[data-test-header='requestPricing.totalPrice']");
  private readonly By _byTotalQuantity = By.Id("totalQuantityValue");

  #endregion Locators

  public void CheckEmailQuoteToSupplier() => ActionsHelper.Click(_byCheckBox);

  public void ClickDeleteButton() => ActionsHelper.Click(_byButtonDelete);

  public void ClickModalYesButton() => ActionsHelper.Click(_byModalButtonYes);

  public void ClickSendQuote() => ActionsHelper.Click(_byButtonSendQuote);

  public void EnterContactEmail(string email) => ActionsHelper.SendKeys(_byContactEmail, email + Keys.Enter);

  public string ReturnBomName() => ActionsHelper.ReturnText(_byBomName);

  public string ReturnCostCode(int index = 0) => ActionsHelper.ReturnText(_byGridCostCode, index);

  public string ReturnCostCodeHeader() => ActionsHelper.ReturnText(_byCostCode);

  public string ReturnDescription(int index = 0) => ActionsHelper.ReturnText(_byGridDescription, index);

  public string ReturnDescriptionHeader() => ActionsHelper.ReturnText(_byDescription);

  public string ReturnItemCount() => ActionsHelper.ReturnCount(_byQuoteRow).ToString();

  public string ReturnOrderItemsTitle() => ActionsHelper.ReturnText(_byOrderItemsTitle);

  public string ReturnPrice(int index = 0) => ActionsHelper.ReturnText(_byGridPrice, index);

  public string ReturnProjectName() => ActionsHelper.ReturnText(_byProjectName);

  public string ReturnQuantity(int index = 0) => ActionsHelper.ReturnText(_byGridQuantity, index);

  public string ReturnQuantityHeader() => ActionsHelper.ReturnText(_byQuantity);

  public string ReturnQuoteDetailsHeader() => ActionsHelper.ReturnText(_byOrderDetailsHeader);

  public string ReturnQuoteNumber() => ActionsHelper.ReturnText(_byQuoteNumber);

  public string ReturnSize(int index = 0) => ActionsHelper.ReturnText(_byGridSize, index);

  public string ReturnSizeHeader() => ActionsHelper.ReturnText(_bySize);

  public string ReturnStatus() => ActionsHelper.ReturnText(_byQuoteStatus);

  public string ReturnTotalPriceHeader() => ActionsHelper.ReturnText(_byTotalPrice);

  public string ReturnTotalQuantity() => ActionsHelper.ReturnText(_byTotalQuantity);

  public void SelectSupplier(string supplier)
  {
    ActionsHelper.Click(_bySupplierDropDownArrow);
    ActionsHelper.ClickOnEqualText(_bySupplier, supplier);
  }

  public void WaitForConfirmationDialog() => WaitHelper.WaitUntilElementIsVisible(_byModalButtonYes);

  public void WaitForQuoteDetailsHeader() => WaitHelper.WaitUntilElementIsVisible(_byOrderDetailsHeader);

  public void WaitUntilSaveButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byButtonSave);

  public void WaitUntilToastPopupIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byToastSuccessElement);

  public void WaitUntilToastPopupIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byToastSuccessElement);
}
