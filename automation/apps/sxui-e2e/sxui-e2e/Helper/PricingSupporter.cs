using MEP.automation.core.Pages;
using sxui_e2e.Pages;

namespace sxui_e2e.Helper
{
  public class PricingSupporter
  {
    private BOMDetailPage _bOMDetailPage;
    private Spinners _spinners;

    public PricingSupporter(Spinners spinners, BOMDetailPage bOMDetailPage)
    {
      _spinners = spinners;
      _bOMDetailPage = bOMDetailPage;
    }

    public void WaitForBOMUpdate()
    {
      _bOMDetailPage.WaitUntilUpdatingPricingPopupVisible();
      _bOMDetailPage.WaitUntilUpdatingPricingPopupInvisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }
  }
}
