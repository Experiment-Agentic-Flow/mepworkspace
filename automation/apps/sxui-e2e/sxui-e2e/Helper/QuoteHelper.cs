using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData.QuotesData;
using Xunit;
// ReSharper disable IdentifierTypo
// ReSharper disable ClassNeverInstantiated.Global

namespace sxui_e2e.Helper;

public class QuoteHelper : BasePageModel
{
  private readonly QuoteDetailPage _quoteDetailPage;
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

  public QuoteHelper(QuoteDetailPage quoteDetailPage, WebDriverManager webDriverManager) : base(webDriverManager)
  {
    _quoteDetailPage = quoteDetailPage;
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

  public void AssertQuoteDetailPage()
  {
    const string count = "9";

    Assert.Equal(_quotesFields.BOMName, ActionsHelper.ReturnText(_quoteDetailPage._byBomName));
    Assert.Equal(_quotesFields.OrderDetailsHeader, ActionsHelper.ReturnText(_quoteDetailPage._byOrderDetailsHeader));
    Assert.Equal(_quotesFields.ProjectName, ActionsHelper.ReturnText(_quoteDetailPage._byProjectName));
    Assert.Equal(_quotesFields.OrderItemsTitle, ActionsHelper.ReturnText(_quoteDetailPage._byOrderItemsTitle));
    Assert.Equal(_quotesFields.DescriptionHeader, ActionsHelper.ReturnText(_quoteDetailPage._byDescription));
    Assert.Equal(_quotesFields.SizeHeader, ActionsHelper.ReturnText(_quoteDetailPage._bySize));
    Assert.Equal(_quotesFields.CostCodeHeader, ActionsHelper.ReturnText(_quoteDetailPage._byCostCode));
    Assert.Equal(_quotesFields.PriceHeader, ActionsHelper.ReturnText(_quoteDetailPage._byPrice));
    Assert.Equal(_quotesFields.QuantityHeader, ActionsHelper.ReturnText(_quoteDetailPage._byQuantity));
    Assert.Equal(_quotesFields.TotalQuantityValue, ActionsHelper.ReturnText(_quoteDetailPage._byTotalQuantityValue));
    Assert.Equal(count, ActionsHelper.ReturnCount(_quoteDetailPage._byQuoteRow).ToString());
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
      Assert.Equal(kvp.Key.ComponentName, ActionsHelper.ReturnText(_quoteDetailPage._byComponentName, kvp.Value));
      Assert.Equal(kvp.Key.Size, ActionsHelper.ReturnText(_quoteDetailPage._bySizeValue, kvp.Value));
      Assert.Equal(kvp.Key.CostCode, ActionsHelper.ReturnText(_quoteDetailPage._byCostCodeValue, kvp.Value));
      Assert.Equal(kvp.Key.Price, ActionsHelper.ReturnText(_quoteDetailPage._byPriceValue, kvp.Value));
      Assert.Equal(kvp.Key.Quantity, ActionsHelper.ReturnText(_quoteDetailPage._byQuantityValue, kvp.Value));
    }
  }
}
