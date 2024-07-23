using hcui_e2e.Helpers.SupplierPricing;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.SupplierPricingSteps
{
  [Binding]
  public class SupplierPricingSteps
  {
    private PricingHelper _pricingHelper;

    public SupplierPricingSteps(PricingHelper pricingHelper

      )
    {
      _pricingHelper = pricingHelper;
    }

    [When(@"the estimator selects the Approved Suppliers, get prices, chooses the lowest price, and applies the prices with Alternates OFF")]
    public void WhenTheEstimatorSelectsTheApprovedSuppliersGetPricesChoosesTheLowestPriceAndAppliesThePrices()
    {
      _pricingHelper.SelectTheSuppliersAndGetThePrices(false);
      _pricingHelper.GetTheLowestPricesAndApplySelection();
    }

    [When(@"the estimator selects the Approved Suppliers, get prices, chooses the alternate price, and applies the prices")]
    public void WhenTheEstimatorSelectsTheApprovedSuppliersGetPricesChoosesTheAlternatePriceAndAppliesThePrices()
    {
      _pricingHelper.SelectTheSuppliersAndGetThePrices();
      _pricingHelper.SelectTheAlternatePricing();
    }
  }
}
