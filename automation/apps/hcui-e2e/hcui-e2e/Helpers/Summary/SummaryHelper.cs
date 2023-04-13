using hcui_e2e.Pages.Summary;
using MEP.automation.core.Helpers;

namespace hcui_e2e.Helpers.Summary
{
  public class SummaryHelper
  {
    private SummaryPage _summaryPage;
    private WaitHelper _waitHelper;

    private int[] xyCoords = {0, 0, 500, 0};

    public SummaryHelper(SummaryPage summaryPage, WaitHelper waitHelper)
    {
      _summaryPage = summaryPage;
      _waitHelper = waitHelper;            
    }

    public void UpdateDiscountMultiplier(string discountMultiplier, int index, bool scroll)
    {
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }      
      _summaryPage.ClickDiscountMultiplierTextbox(0);
      _summaryPage.EnterDataInDiscountMultiplierTextbox(discountMultiplier, index);
      _waitHelper.PowerNap("large");
    }

    public void UpdateLabor(string labor, int index, bool scroll)
    {
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      _summaryPage.ClickLaborTextbox(0);
      _summaryPage.EnterDataInLaborTextbox(labor, index);
      _waitHelper.PowerNap("large");
    }

    public void UpdateNetPrice(string netPrice, int index, bool scroll)
    {
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      _summaryPage.ClickNetPriceTextbox(0);
      _summaryPage.EnterDataInNetPriceTextbox(netPrice, index);
      _waitHelper.PowerNap("large");
    }
  }
}
