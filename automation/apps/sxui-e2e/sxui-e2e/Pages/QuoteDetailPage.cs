using MEP.automation.core;
using OpenQA.Selenium;
// ReSharper disable IdentifierTypo
// ReSharper disable ClassNeverInstantiated.Global
// ReSharper disable InconsistentNaming
// ReSharper disable StringLiteralTypo

namespace sxui_e2e.Pages;

public class QuoteDetailPage : BasePageModel
{
  private const string Supplier = "Trimble Tech - XMEN Distributing 1";
  private const string ContactEmail = "trimbletechcont5@mailinator.com";
  public QuoteDetailPage(WebDriverManager webDriverManager) : base(webDriverManager)
  {
  }

  #region Locators

  public readonly By _byBomName = By.Id("bomName");
  private readonly By _byCheckBox = By.CssSelector(".dx-checkbox-icon");
  private readonly By _byContactEmail = By.CssSelector("[data-test-field='inputContactEmail']");
  public readonly By _byCostCode = By.CssSelector("[data-test-header='costCode']");
  public readonly By _byCostCodeValue = By.CssSelector("[data-test-field='costCode']");
  private readonly By _byCreateQuoteButton = By.Id("bomOpenQuotePage");
  public readonly By _byComponentName = By.CssSelector("[data-test-field='componentName']");
  public readonly By _byDescription = By.CssSelector("[data-test-header='componentName']");
  public readonly By _byOrderDetailsHeader = By.Id("orderDetailsHeader");
  public readonly By _byOrderItemsTitle = By.Id("order-items-title");
  public readonly By _byPrice = By.CssSelector("[data-test-header='requestPricing.totalPrice']");
  public readonly By _byPriceValue = By.CssSelector("[data-test-field='requestPricing.totalPrice']");
  public readonly By _byProjectName = By.Id("projectName");
  public readonly By _byQuantity = By.CssSelector("[data-test-header='requestPricing.quantity']");
  public readonly By _byQuantityValue = By.CssSelector("[data-test-field='quantity']");
  public readonly By _byQuoteRow = By.ClassName("component-name-cell");
  public readonly By _byQuoteStatus = By.Id("dropDownOrderStatus");
  private readonly By _bySaveButton = By.Id("saveButton");
  private readonly By _bySendQuoteButton = By.Id("sendButton");
  public readonly By _bySize = By.CssSelector("[data-test-header='size']");
  public readonly By _bySizeValue = By.CssSelector("[data-test-field='size']");
  private readonly By _bySubmitQuoteButton = By.Id("modalSubmit");
  private readonly By _bySupplier = By.CssSelector(".supplier-item");
  private readonly By _bySupplierDropDownArrow = By.ClassName("dx-dropdowneditor-icon");
  public readonly By _byTotalQuantityValue = By.Id("totalQuantityValue");

  #endregion

  public void CheckEmailQuoteToSupplier() => ActionsHelper.Click(_byCheckBox);
  public void ClickCreateQuoteButton() => ActionsHelper.Click(_byCreateQuoteButton);
  public void ClickSendQuote() => ActionsHelper.Click(_bySendQuoteButton);
  public void ClickSubmitQuote() => ActionsHelper.Click(_bySubmitQuoteButton);

  public void EnterContactEmail() => ActionsHelper.SendKeys(_byContactEmail, ContactEmail + Keys.Enter);
  public void SelectSupplier()
  {
    ActionsHelper.Click(_bySupplierDropDownArrow);
    ActionsHelper.ClickOnEqualText(_bySupplier, Supplier);
  }

  public void WaitForQuoteDetailsHeader() => WaitHelper.WaitUntilElementIsVisible(_byOrderDetailsHeader);
  public void WaitForConfirmationDialog() => WaitHelper.WaitUntilElementIsVisible(_bySubmitQuoteButton);
  public void WaitUntilCreateQuoteButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byCreateQuoteButton);
  public void WaitUntilSaveButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_bySaveButton);
}
