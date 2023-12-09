using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using Newtonsoft.Json;
using OpenQA.Selenium;
using sxui_e2e.TestData.QuotesData;
using Xunit;

namespace sxui_e2e.Pages;

public class QuoteDetailPage : BasePageModel
{
  private QuotesFields _itemsInQuoteRow1;
  private QuotesFields _itemsInQuoteRow2;
  private QuotesFields _itemsInQuoteRow3;
  private QuotesFields _itemsInQuoteRow4;
  private QuotesFields _itemsInQuoteRow5;
  private QuotesFields _itemsInQuoteRow6;
  private QuotesFields _itemsInQuoteRow7;
  private QuotesFields _itemsInQuoteRow8;
  private QuotesFields _itemsInQuoteRow9;
  private QuotesFields _quotesFields;
  private static List<QuotesFields> _quotesFieldsDataAll;

  public QuoteDetailPage(WebDriverManager webDriverManager) : base(webDriverManager)
  {
    _quotesFieldsDataAll = JsonConvert.DeserializeObject<List<QuotesFields>>(File.ReadAllText(@"TestData/QuotesData/QuotesData.json"));
    _itemsInQuoteRow1 = _quotesFieldsDataAll[1];
    _itemsInQuoteRow2 = _quotesFieldsDataAll[2];
    _itemsInQuoteRow3 = _quotesFieldsDataAll[3];
    _itemsInQuoteRow4 = _quotesFieldsDataAll[4];
    _itemsInQuoteRow5 = _quotesFieldsDataAll[5];
    _itemsInQuoteRow6 = _quotesFieldsDataAll[6];
    _itemsInQuoteRow7 = _quotesFieldsDataAll[7];
    _itemsInQuoteRow8 = _quotesFieldsDataAll[8];
    _itemsInQuoteRow9 = _quotesFieldsDataAll[9];
    _quotesFields = _quotesFieldsDataAll[0];
  }

  #region Locators

  private By _byBOMName = By.Id("bomName");
  private By _byCostCode = By.CssSelector("[data-test-header='costCode']");
  private By _byCostCodeValue = By.CssSelector("[data-test-field='costCode']");
  private By _byCreateQuoteButton = By.Id("bomOpenQuotePage");
  private By _byComponentName = By.CssSelector("[data-test-field='componentName']");
  private By _byDescription = By.CssSelector("[data-test-header='componentName']");
  private By _byOrderDetailsHeader = By.Id("orderDetailsHeader");
  private By _byOrderItemsTitle = By.Id("order-items-title");
  private By _byPrice = By.CssSelector("[data-test-header='requestPricing.totalPrice']");
  private By _byPriceValue = By.CssSelector("[data-test-field='requestPricing.totalPrice']");
  private By _byProjectName = By.Id("projectName");
  private By _byQuantity = By.CssSelector("[data-test-header='requestPricing.quantity']");
  private By _byQuantityValue = By.CssSelector("[data-test-field='quantity']");
  private By _byQuoteRow = By.ClassName("component-name-cell");
  private By _bySaveButton = By.Id("saveButton");
  private By _bySize = By.CssSelector("[data-test-header='size']");
  private By _bySizeValue = By.CssSelector("[data-test-field='size']");
  private By _byTotalQuantityHeader = By.Id("orderTotalQuantity");

  #endregion

  #region Methods

  public void ClickCreateQuoteButton() => ActionsHelper.Click(_byCreateQuoteButton);
  public void WaitUntilCreateQuoteButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byCreateQuoteButton);
  public void WaitUntilSaveButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_bySaveButton);

  #endregion

  public void AssertQuoteDetailPage()
  {
    const string count = "9";

    Assert.Equal(_quotesFields.BOMName, ActionsHelper.ReturnText(_byBOMName));
    Assert.Equal(_quotesFields.OrderDetailsHeader, ActionsHelper.ReturnText(_byOrderDetailsHeader));
    Assert.Equal(_quotesFields.ProjectName, ActionsHelper.ReturnText(_byProjectName));
    Assert.Equal(_quotesFields.OrderItemsTitle, ActionsHelper.ReturnText(_byOrderItemsTitle));
    Assert.Equal(_quotesFields.DescriptionHeader, ActionsHelper.ReturnText(_byDescription));
    Assert.Equal(_quotesFields.SizeHeader, ActionsHelper.ReturnText(_bySize));
    Assert.Equal(_quotesFields.CostCodeHeader, ActionsHelper.ReturnText(_byCostCode));
    Assert.Equal(_quotesFields.PriceHeader, ActionsHelper.ReturnText(_byPrice));
    Assert.Equal(_quotesFields.QuantityHeader, ActionsHelper.ReturnText(_byQuantity));
    // Assert.Equal(quotesFields.TotalQuantityHeader, ActionsHelper.ReturnText(_byTotalQuantityHeader));

    Assert.Equal(count, ActionsHelper.ReturnCount(_byQuoteRow).ToString());
    AssertItemsInQuoteRow1();
    AssertItemsInQuoteRow2();
    AssertItemsInQuoteRow3();
    AssertItemsInQuoteRow4();
    AssertItemsInQuoteRow5();
    AssertItemsInQuoteRow6();
    AssertItemsInQuoteRow7();
    AssertItemsInQuoteRow8();
    AssertItemsInQuoteRow9();
  }

  private void AssertItemsInQuoteRow1()
  {
    Assert.Equal(_itemsInQuoteRow1.ComponentName, ActionsHelper.ReturnText(_byComponentName));
    Assert.Equal(_itemsInQuoteRow1.Size, ActionsHelper.ReturnText(_bySizeValue));
    Assert.Equal(_itemsInQuoteRow1.CostCode, ActionsHelper.ReturnText(_byCostCodeValue));
    Assert.Equal(_itemsInQuoteRow1.Price, ActionsHelper.ReturnText(_byPriceValue));
    Assert.Equal(_itemsInQuoteRow1.Quantity, ActionsHelper.ReturnText(_byQuantityValue));
  }

  private void AssertItemsInQuoteRow2()
  {
    Assert.Equal(_itemsInQuoteRow2.ComponentName, ActionsHelper.ReturnText(_byComponentName, 1));
    Assert.Equal(_itemsInQuoteRow2.Size, ActionsHelper.ReturnText(_bySizeValue, 1));
    Assert.Equal(_itemsInQuoteRow2.CostCode, ActionsHelper.ReturnText(_byCostCodeValue, 1));
    Assert.Equal(_itemsInQuoteRow2.Price, ActionsHelper.ReturnText(_byPriceValue, 1));
    Assert.Equal(_itemsInQuoteRow2.Quantity, ActionsHelper.ReturnText(_byQuantityValue, 1));
  }
  private void AssertItemsInQuoteRow3()
  {
    Assert.Equal(_itemsInQuoteRow3.ComponentName, ActionsHelper.ReturnText(_byComponentName, 2));
    Assert.Equal(_itemsInQuoteRow3.Size, ActionsHelper.ReturnText(_bySizeValue, 2));
    Assert.Equal(_itemsInQuoteRow3.CostCode, ActionsHelper.ReturnText(_byCostCodeValue, 2));
    Assert.Equal(_itemsInQuoteRow3.Price, ActionsHelper.ReturnText(_byPriceValue, 2));
    Assert.Equal(_itemsInQuoteRow3.Quantity, ActionsHelper.ReturnText(_byQuantityValue, 2));
  }
  private void AssertItemsInQuoteRow4()
  {
    Assert.Equal(_itemsInQuoteRow4.ComponentName, ActionsHelper.ReturnText(_byComponentName, 3));
    Assert.Equal(_itemsInQuoteRow4.Size, ActionsHelper.ReturnText(_bySizeValue, 3));
    Assert.Equal(_itemsInQuoteRow4.CostCode, ActionsHelper.ReturnText(_byCostCodeValue, 3));
    Assert.Equal(_itemsInQuoteRow4.Price, ActionsHelper.ReturnText(_byPriceValue, 3));
    Assert.Equal(_itemsInQuoteRow4.Quantity, ActionsHelper.ReturnText(_byQuantityValue, 3));
  }
  private void AssertItemsInQuoteRow5()
  {
    Assert.Equal(_itemsInQuoteRow5.ComponentName, ActionsHelper.ReturnText(_byComponentName, 4));
    Assert.Equal(_itemsInQuoteRow5.Size, ActionsHelper.ReturnText(_bySizeValue, 4));
    Assert.Equal(_itemsInQuoteRow5.CostCode, ActionsHelper.ReturnText(_byCostCodeValue, 4));
    Assert.Equal(_itemsInQuoteRow5.Price, ActionsHelper.ReturnText(_byPriceValue, 4));
    Assert.Equal(_itemsInQuoteRow5.Quantity, ActionsHelper.ReturnText(_byQuantityValue, 4));
  }
  private void AssertItemsInQuoteRow6()
  {
    Assert.Equal(_itemsInQuoteRow6.ComponentName, ActionsHelper.ReturnText(_byComponentName, 5));
    Assert.Equal(_itemsInQuoteRow6.Size, ActionsHelper.ReturnText(_bySizeValue, 5));
    Assert.Equal(_itemsInQuoteRow6.CostCode, ActionsHelper.ReturnText(_byCostCodeValue, 5));
    Assert.Equal(_itemsInQuoteRow6.Price, ActionsHelper.ReturnText(_byPriceValue, 5));
    Assert.Equal(_itemsInQuoteRow6.Quantity, ActionsHelper.ReturnText(_byQuantityValue, 5));
  }
  private void AssertItemsInQuoteRow7()
  {
    Assert.Equal(_itemsInQuoteRow7.ComponentName, ActionsHelper.ReturnText(_byComponentName, 6));
    Assert.Equal(_itemsInQuoteRow7.Size, ActionsHelper.ReturnText(_bySizeValue, 6));
    Assert.Equal(_itemsInQuoteRow7.CostCode, ActionsHelper.ReturnText(_byCostCodeValue, 6));
    Assert.Equal(_itemsInQuoteRow7.Price, ActionsHelper.ReturnText(_byPriceValue, 6));
    Assert.Equal(_itemsInQuoteRow7.Quantity, ActionsHelper.ReturnText(_byQuantityValue, 6));
  }
  private void AssertItemsInQuoteRow8()
  {
    Assert.Equal(_itemsInQuoteRow8.ComponentName, ActionsHelper.ReturnText(_byComponentName, 7));
    Assert.Equal(_itemsInQuoteRow8.Size, ActionsHelper.ReturnText(_bySizeValue, 7));
    Assert.Equal(_itemsInQuoteRow8.CostCode, ActionsHelper.ReturnText(_byCostCodeValue, 7));
    Assert.Equal(_itemsInQuoteRow8.Price, ActionsHelper.ReturnText(_byPriceValue, 7));
    Assert.Equal(_itemsInQuoteRow8.Quantity, ActionsHelper.ReturnText(_byQuantityValue, 7));
  }
  private void AssertItemsInQuoteRow9()
  {
    Assert.Equal(_itemsInQuoteRow9.ComponentName, ActionsHelper.ReturnText(_byComponentName, 8));
    Assert.Equal(_itemsInQuoteRow9.Size, ActionsHelper.ReturnText(_bySizeValue, 8));
    Assert.Equal(_itemsInQuoteRow9.CostCode, ActionsHelper.ReturnText(_byCostCodeValue, 8));
    Assert.Equal(_itemsInQuoteRow9.Price, ActionsHelper.ReturnText(_byPriceValue, 8));
    Assert.Equal(_itemsInQuoteRow9.Quantity, ActionsHelper.ReturnText(_byQuantityValue, 8));
  }
}
