using sxui_e2e.Pages;
using sxui_e2e.TestData.QuotesData;
using Xunit;

namespace sxui_e2e.Helper;

public class QuotesAssertHelper
{
  private QuoteDetailPage _quoteDetailPage;

  public QuotesAssertHelper(QuoteDetailPage quoteDetailPage)
  {
    _quoteDetailPage = quoteDetailPage;
  }

  public void AssertQuoteDetailPage(QuotesFields quotesFields)
  {
    Assert.Equal(quotesFields.BOMName, _quoteDetailPage.ReturnBOMName());
    Assert.Equal(quotesFields.OrderDetailsHeader, _quoteDetailPage.ReturnOrderDetailsHeader());
    Assert.Equal(quotesFields.ProjectName, _quoteDetailPage.ReturnProjectName());

    Assert.Equal("9", _quoteDetailPage.ReturnQuoteCount().ToString());
  }
}
