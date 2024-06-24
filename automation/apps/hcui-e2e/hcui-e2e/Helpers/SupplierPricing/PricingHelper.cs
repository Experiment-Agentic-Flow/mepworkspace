using hcui_e2e.Pages.SupplierPricing;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.SupplierPricing
{
  public class PricingHelper
  {
    private PricingPage _pricingPage;
    private PricingResult _pricingResult;
    private Spinners _spinner;

    public PricingHelper(PricingPage pricingPage, PricingResult pricingResult, Spinners spinner)
    {
      _pricingPage = pricingPage;
      _pricingResult = pricingResult;
      _spinner = spinner;
    }

    public void SelectTheSuppliersAndGetThePrices()
    {
      _pricingPage.IsGetPricesButtonEnabled();
      _pricingPage.IsCancelButtonEnabled();
      _pricingPage.IsAlternatesTitleVisible();
      _pricingPage.ClickAlternatesONButton();
      _pricingPage.IsAlternatesOFFVisible();
      _pricingPage.SelectApprovedSuppliers();
      _pricingPage.ClickGetPricesButton();
      _pricingPage.IsGetPricesButtonEnabled();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _pricingPage.IsStatusInformationHeadingVisible();
      _pricingPage.IsProgressMessageVisible();
      _pricingPage.IsRunningPricesOverlayVisible();
      _pricingPage.IsRunningPricesOverlayGetUpdatedVisible();
      _pricingPage.IsStatusInformationHeadingInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void GetTheLowestPricesAndApplySelection()
    {
      _pricingResult.IsPricingResultsGridVisible();
      _pricingResult.ClickSelectLowestPriceButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _pricingResult.IsSelectedPriceCountVisible();
      _pricingResult.ClickApplySelectionsButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _pricingResult.IsUpdatingPricesOverlayVisible();
    }
  }
}
