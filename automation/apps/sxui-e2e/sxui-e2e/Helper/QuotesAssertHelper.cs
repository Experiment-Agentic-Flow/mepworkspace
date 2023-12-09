using MEP.automation.core;
using MEP.automation.core.Helpers;
using sxui_e2e.Pages;
using sxui_e2e.TestData.QuotesData;
using Xunit;

namespace sxui_e2e.Helper;

public class QuotesAssertHelper : BasePageModel
{
  private QuoteDetailPage _quoteDetailPage;

  public QuotesAssertHelper(WebDriverManager webDriverManager, QuoteDetailPage quoteDetailPage) : base(webDriverManager)
  {
    _quoteDetailPage = quoteDetailPage;
  }
  public void AssertQuoteDetailPage(QuotesFields quotesFields)
  {
    Assert.Equal(quotesFields.BOMName, _quoteDetailPage.ReturnBOMName());
    Assert.Equal(quotesFields.OrderDetailsHeader, _quoteDetailPage.ReturnOrderDetailsHeader());
    Assert.Equal(quotesFields.ProjectName, _quoteDetailPage.ReturnProjectName());
    Assert.Equal(quotesFields.OrderItemsTitle, ActionsHelper.ReturnText(_quoteDetailPage._byOrderItemsTitle));
    Assert.Equal(quotesFields.DescriptionHeader, ActionsHelper.ReturnText(_quoteDetailPage._byDescription));
    Assert.Equal(quotesFields.SizeHeader, ActionsHelper.ReturnText(_quoteDetailPage._bySize));
    Assert.Equal(quotesFields.CostCodeHeader, ActionsHelper.ReturnText(_quoteDetailPage._byCostCode));
    Assert.Equal(quotesFields.PriceHeader, ActionsHelper.ReturnText(_quoteDetailPage._byPrice));
    Assert.Equal(quotesFields.QuantityHeader, ActionsHelper.ReturnText(_quoteDetailPage._byQuantity));
    // Assert.Equal(quotesFields.TotalQuantityHeader, ActionsHelper.ReturnText(_quoteDetailPage._byTotalQuantityHeader));

    Assert.Equal("9", _quoteDetailPage.ReturnQuoteCount().ToString());
  }

}
