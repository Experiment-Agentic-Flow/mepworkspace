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
  private readonly QuotesFields _itemsInQuoteRow1;
  private readonly QuotesFields _itemsInQuoteRow2;
  private readonly QuotesFields _itemsInQuoteRow3;
  private readonly QuotesFields _itemsInQuoteRow4;
  private readonly QuotesFields _itemsInQuoteRow5;
  private readonly QuotesFields _itemsInQuoteRow6;
  private readonly QuotesFields _itemsInQuoteRow7;
  private readonly QuotesFields _itemsInQuoteRow8;
  private readonly QuotesFields _itemsInQuoteRow9;
  private readonly QuotesFields _quotesFields;
  private readonly Dictionary<QuotesFields, int> _itemsInQuote = new();

  public QuoteDetailPage(WebDriverManager webDriverManager) : base(webDriverManager)
  {
    var quotesFieldsDataAll = JsonConvert.DeserializeObject<List<QuotesFields>>(File.ReadAllText(@"TestData/QuotesData/QuotesData.json"));
    _itemsInQuoteRow1 = quotesFieldsDataAll[1];
    _itemsInQuoteRow2 = quotesFieldsDataAll[2];
    _itemsInQuoteRow3 = quotesFieldsDataAll[3];
    _itemsInQuoteRow4 = quotesFieldsDataAll[4];
    _itemsInQuoteRow5 = quotesFieldsDataAll[5];
    _itemsInQuoteRow6 = quotesFieldsDataAll[6];
    _itemsInQuoteRow7 = quotesFieldsDataAll[7];
    _itemsInQuoteRow8 = quotesFieldsDataAll[8];
    _itemsInQuoteRow9 = quotesFieldsDataAll[9];
    _quotesFields = quotesFieldsDataAll[0];
  }

  #region Locators

  private readonly By _byBomName = By.Id("bomName");
  private readonly By _byCostCode = By.CssSelector("[data-test-header='costCode']");
  private readonly By _byCostCodeValue = By.CssSelector("[data-test-field='costCode']");
  private readonly By _byCreateQuoteButton = By.Id("bomOpenQuotePage");
  private readonly By _byComponentName = By.CssSelector("[data-test-field='componentName']");
  private readonly By _byDescription = By.CssSelector("[data-test-header='componentName']");
  private readonly By _byOrderDetailsHeader = By.Id("orderDetailsHeader");
  private readonly By _byOrderItemsTitle = By.Id("order-items-title");
  private readonly By _byPrice = By.CssSelector("[data-test-header='requestPricing.totalPrice']");
  private readonly By _byPriceValue = By.CssSelector("[data-test-field='requestPricing.totalPrice']");
  private readonly By _byProjectName = By.Id("projectName");
  private readonly By _byQuantity = By.CssSelector("[data-test-header='requestPricing.quantity']");
  private readonly By _byQuantityValue = By.CssSelector("[data-test-field='quantity']");
  private readonly By _byQuoteRow = By.ClassName("component-name-cell");
  private readonly By _bySaveButton = By.Id("saveButton");
  private readonly By _bySize = By.CssSelector("[data-test-header='size']");
  private readonly By _bySizeValue = By.CssSelector("[data-test-field='size']");
  private readonly By _byTotalQuantityValue = By.Id("totalQuantityValue");

  #endregion

  public void ClickCreateQuoteButton() => ActionsHelper.Click(_byCreateQuoteButton);
  public void WaitUntilCreateQuoteButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byCreateQuoteButton);
  public void WaitUntilSaveButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_bySaveButton);

  public void AssertQuoteDetailPage()
  {
    const string count = "9";

    Assert.Equal(_quotesFields.BOMName, ActionsHelper.ReturnText(_byBomName));
    Assert.Equal(_quotesFields.OrderDetailsHeader, ActionsHelper.ReturnText(_byOrderDetailsHeader));
    Assert.Equal(_quotesFields.ProjectName, ActionsHelper.ReturnText(_byProjectName));
    Assert.Equal(_quotesFields.OrderItemsTitle, ActionsHelper.ReturnText(_byOrderItemsTitle));
    Assert.Equal(_quotesFields.DescriptionHeader, ActionsHelper.ReturnText(_byDescription));
    Assert.Equal(_quotesFields.SizeHeader, ActionsHelper.ReturnText(_bySize));
    Assert.Equal(_quotesFields.CostCodeHeader, ActionsHelper.ReturnText(_byCostCode));
    Assert.Equal(_quotesFields.PriceHeader, ActionsHelper.ReturnText(_byPrice));
    Assert.Equal(_quotesFields.QuantityHeader, ActionsHelper.ReturnText(_byQuantity));
    Assert.Equal(_quotesFields.TotalQuantityValue, ActionsHelper.ReturnText(_byTotalQuantityValue));
    Assert.Equal(count, ActionsHelper.ReturnCount(_byQuoteRow).ToString());
    AssertItemsInQuoteRow();
  }

  private void AssertItemsInQuoteRow()
  {
    // Adding items to dictionary
    _itemsInQuote.Add(_itemsInQuoteRow1, 0);
    _itemsInQuote.Add(_itemsInQuoteRow2, 1);
    _itemsInQuote.Add(_itemsInQuoteRow3, 2);
    _itemsInQuote.Add(_itemsInQuoteRow4, 3);
    _itemsInQuote.Add(_itemsInQuoteRow5, 4);
    _itemsInQuote.Add(_itemsInQuoteRow6, 5);
    _itemsInQuote.Add(_itemsInQuoteRow7, 6);
    _itemsInQuote.Add(_itemsInQuoteRow8, 7);
    _itemsInQuote.Add(_itemsInQuoteRow9, 8);

    // Looping through dictionary and asserting values in the items quote rows
    foreach (KeyValuePair<QuotesFields, int> kvp in _itemsInQuote)
    {
      Assert.Equal(kvp.Key.ComponentName, ActionsHelper.ReturnText(_byComponentName, kvp.Value));
      Assert.Equal(kvp.Key.Size, ActionsHelper.ReturnText(_bySizeValue, kvp.Value));
      Assert.Equal(kvp.Key.CostCode, ActionsHelper.ReturnText(_byCostCodeValue, kvp.Value));
      Assert.Equal(kvp.Key.Price, ActionsHelper.ReturnText(_byPriceValue, kvp.Value));
      Assert.Equal(kvp.Key.Quantity, ActionsHelper.ReturnText(_byQuantityValue, kvp.Value));
    }
  }
}
