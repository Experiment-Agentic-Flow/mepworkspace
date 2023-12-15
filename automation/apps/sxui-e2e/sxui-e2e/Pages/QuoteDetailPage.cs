using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using Newtonsoft.Json;
using OpenQA.Selenium;
using sxui_e2e.TestData.QuotesData;
using Xunit;
// ReSharper disable IdentifierTypo
// ReSharper disable ClassNeverInstantiated.Global

namespace sxui_e2e.Pages;

public class QuoteDetailPage : BasePageModel
{

  public QuoteDetailPage(WebDriverManager webDriverManager) : base(webDriverManager)
  {
  }

  #region Locators

  public readonly By _byBomName = By.Id("bomName");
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
  private readonly By _bySaveButton = By.Id("saveButton");
  public readonly By _bySize = By.CssSelector("[data-test-header='size']");
  public readonly By _bySizeValue = By.CssSelector("[data-test-field='size']");
  public readonly By _byTotalQuantityValue = By.Id("totalQuantityValue");

  #endregion

  public void ClickCreateQuoteButton() => ActionsHelper.Click(_byCreateQuoteButton);
  public void WaitUntilCreateQuoteButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byCreateQuoteButton);
  public void WaitUntilSaveButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_bySaveButton);
}
