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

    public void SelectTheSuppliersAndGetThePrices(bool alternates = true)
    {
      ValidatePricingPageState();

      if (!alternates)
      {
        _pricingPage.ClickAlternatesONButton();
        _pricingPage.IsAlternatesOFFVisible();
      }

      _pricingPage.SelectAllSuppliers();
      ExecuteGetPricesProcess();
    }

    private void ValidatePricingPageState()
    {
      _pricingPage.IsGetPricesButtonEnabled();
      _pricingPage.IsCancelButtonEnabled();
      _pricingPage.IsAlternatesTitleVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void ExecuteGetPricesProcess()
    {
      _pricingPage.ClickGetPricesButton();
      _pricingPage.IsGetPricesButtonEnabled();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      VerifyPricingProcessOverlay();
    }

    private void VerifyPricingProcessOverlay()
    {
      _pricingPage.IsStatusInformationHeadingVisible();
      _pricingPage.IsProgressMessageVisible();
      _pricingPage.IsRunningPricesOverlayVisible();
      _pricingPage.IsRunningPricesOverlayGetUpdatedVisible();
      _pricingPage.IsStatusInformationHeadingInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void GetTheLowestPricesAndApplySelection()
    {
      _pricingResult.ClickSearchBox();
      _pricingResult.IsLowestPriceIconVisible();
      SelectAndApplyLowestPrice();
    }

    public void SelectTheAlternatePricing()
    {
      _pricingResult.ClickAlternatePriceCell();
      _pricingResult.IsAlternateIconVisible();
      _pricingResult.IsSelectedPriceCountVisible();
      _pricingResult.ClickApplySelectionsButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void SelectAndApplyLowestPrice()
    {
      _pricingResult.ClickSelectLowestPriceButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _pricingResult.IsSelectedPriceCountVisible();
      _pricingResult.ClickApplySelectionsButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
  }
}
