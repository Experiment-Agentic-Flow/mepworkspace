using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using sxui_e2e.TestData.PricingData;
using sxui_e2e.TestData.QuotesData;
using Xunit;

namespace sxui_e2e.Helper;

public class QuoteHelper
{
  private readonly BOMDetailPage _bOMDetailPage;
  private readonly Dictionary<QuotesFields, int> _itemsInQuote = new();
  private readonly QuotesFields _itemsInQuoteRow1;
  private readonly QuotesFields _itemsInQuoteRow2;
  private readonly QuotesFields _itemsInQuoteRow3;
  private readonly QuotesFields _itemsInQuoteRow4;
  private readonly QuotesFields _itemsInQuoteRow5;
  private readonly QuotesFields _itemsInQuoteRow6;
  private readonly QuotesFields _itemsInQuoteRow7;
  private readonly QuotesFields _itemsInQuoteRow8;
  private readonly QuotesFields _itemsInQuoteRow9;
  private readonly OrderFieldsData _orderFieldsData;
  private readonly OrderHelper _orderHelper;
  private readonly PricingFields _pricingFields;
  private readonly QuoteDetailsPage _quoteDetailPage;
  private readonly QuotesFields _quotesFields;
  private readonly Spinners _spinner;
  private readonly Toast _toast;

  public QuoteHelper(BOMDetailPage bOMDetailPage, BomHelper bOMHelper, OrderHelper orderHelper, QuoteDetailsPage quoteDetailPage, Spinners spinner, Toast toast)
  {
    var orderFieldsDataAll = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"));
    var pricingFieldsDataAll = JsonConvert.DeserializeObject<List<PricingFields>>(File.ReadAllText(@"TestData/PricingData/PricingData.json"));
    var quotesFieldsDataAll = JsonConvert.DeserializeObject<List<QuotesFields>>(File.ReadAllText(@"TestData/QuotesData/QuotesData.json"));
    _bOMDetailPage = bOMDetailPage;
    _itemsInQuoteRow1 = quotesFieldsDataAll[1];
    _itemsInQuoteRow2 = quotesFieldsDataAll[2];
    _itemsInQuoteRow3 = quotesFieldsDataAll[3];
    _itemsInQuoteRow4 = quotesFieldsDataAll[4];
    _itemsInQuoteRow5 = quotesFieldsDataAll[5];
    _itemsInQuoteRow6 = quotesFieldsDataAll[6];
    _itemsInQuoteRow7 = quotesFieldsDataAll[7];
    _itemsInQuoteRow8 = quotesFieldsDataAll[8];
    _itemsInQuoteRow9 = quotesFieldsDataAll[9];
    _orderFieldsData = orderFieldsDataAll[0];
    _orderHelper = orderHelper;
    _pricingFields = pricingFieldsDataAll[0];
    _quoteDetailPage = quoteDetailPage;
    _quoteDetailPage = quoteDetailPage;
    _quotesFields = quotesFieldsDataAll[0];
    _spinner = spinner;
    _toast = toast;
  }

  public static string QuoteNumber { get; set; }

  public void AssertQuoteDetailPage()
  {
    const string count = "9";

    Assert.Equal(_quotesFields.BOMName, _quoteDetailPage.ReturnBomName());
    Assert.Equal(_quotesFields.OrderDetailsHeader, _quoteDetailPage.ReturnQuoteDetailsHeader());
    Assert.Equal(_quotesFields.ProjectName, _quoteDetailPage.ReturnProjectName());
    Assert.Equal(_quotesFields.DescriptionHeader, _quoteDetailPage.ReturnDescriptionHeader());
    Assert.Equal(_quotesFields.SizeHeader, _quoteDetailPage.ReturnSizeHeader());
    Assert.Equal(_quotesFields.CostCodeHeader, _quoteDetailPage.ReturnCostCodeHeader());
    Assert.Equal(_quotesFields.PriceHeader, _quoteDetailPage.ReturnTotalPriceHeader());
    Assert.Equal(_quotesFields.QuantityHeader, _quoteDetailPage.ReturnQuantityHeader());
    Assert.Equal(_quotesFields.TotalQuantityValue, _quoteDetailPage.ReturnTotalQuantity());
    Assert.Equal(count, _quoteDetailPage.ReturnItemCount());
    AssertItemsInQuoteRow();
  }

  public void AssertStatus()
  {
    const string status = "Submitted";
    Assert.Equal(status, (_quoteDetailPage.ReturnStatus()));
  }

  public void CreateQuote(string projectName)
  {
    _bOMDetailPage.WaitUntilBOMGroupingVisible();
    _bOMDetailPage.WaitUntilCheckBoxVisible();
    _bOMDetailPage.ClickCheckbox();
    _bOMDetailPage.WaitUntilCreateQuoteButtonClickable();
    _bOMDetailPage.ClickCreateQuoteButton();
    _spinner.WaitForBigBlueSpinnerToBeInvisible();
    _quoteDetailPage.WaitUntilSaveButtonClickable();
    QuoteNumber = _quoteDetailPage.ReturnQuoteNumber();
  }

  public void DeleteQuote()
  {
    _quoteDetailPage.ClickDeleteButton();
    _quoteDetailPage.WaitForConfirmationDialog();
    _quoteDetailPage.ClickModalYesButton();
    _spinner.WaitForBigBlueSpinnerToBeInvisible();
    _toast.WaitForToastSuccessToBeVisible();
    _toast.WaitForToastSuccessToBeInvisible();
  }

  public void SubmitQuote()
  {
    _quoteDetailPage.SelectSupplier(_pricingFields.ManualSupplierName);
    _quoteDetailPage.CheckEmailQuoteToSupplier();
    _quoteDetailPage.EnterContactEmail(_orderFieldsData.ContactEmail);
    _orderHelper.EnterDeliveryDetails(_orderHelper._orderFieldsData);
    _quoteDetailPage.ClickSendQuote();
    _quoteDetailPage.WaitForConfirmationDialog();
    _quoteDetailPage.ClickModalYesButton();
    _spinner.WaitForBigBlueSpinnerToBeInvisible();
    _toast.WaitForToastSuccessToBeVisible();
    _toast.WaitForToastSuccessToBeInvisible();
    _spinner.WaitForBigBlueSpinnerToBeInvisible();
  }

  #region Private Methods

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
      Assert.Equal(kvp.Key.ComponentName, _quoteDetailPage.ReturnDescription(kvp.Value));
      Assert.Equal(kvp.Key.Size, _quoteDetailPage.ReturnSize(kvp.Value));
      Assert.Equal(kvp.Key.CostCode, _quoteDetailPage.ReturnCostCode(kvp.Value));
      Assert.Equal(kvp.Key.Price, _quoteDetailPage.ReturnPrice(kvp.Value));
      Assert.Equal(kvp.Key.Quantity, _quoteDetailPage.ReturnQuantity(kvp.Value));
    }
  }

  #endregion Private Methods
}
