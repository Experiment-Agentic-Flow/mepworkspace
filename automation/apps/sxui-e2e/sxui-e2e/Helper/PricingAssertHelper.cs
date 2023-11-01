using MEP.automation.pricing.Pages;
using MEP.automation.pricing.TestData;
using Xunit;

namespace sxui_e2e.Helper
{
  public class PricingAssertHelper
  {
    private PricingResultsPage _pricingResultsPage;

    public PricingAssertHelper(PricingResultsPage pricingResultsPage)
    {
      _pricingResultsPage = pricingResultsPage;
    }

    public void AssertPricingResults(PricingResultsFields pricingResultsFields)
    {
      Assert.Equal(pricingResultsFields.PricingResultsHeader, _pricingResultsPage.ReturnPageHeader());
      Assert.Equal(pricingResultsFields.PricingResultsDescriptionColumnHeader, _pricingResultsPage.ReturnDescriptionColumnHeader());
      Assert.Equal(pricingResultsFields.PricingResultsSizeColumnHeader, _pricingResultsPage.ReturnSizeColumnHeader());
      Assert.Equal(pricingResultsFields.PricingResultsPriceUnitColumnHeader, _pricingResultsPage.ReturnPriceUnitColumnHeader());
      Assert.Equal(pricingResultsFields.PricingResultsQuantityColumnHeader, _pricingResultsPage.ReturnQuantityColumnHeader());
      Assert.Equal(pricingResultsFields.PricingResultsAcceptedPriceColumnHeader, _pricingResultsPage.ReturnAcceptedPriceColumnHeader());
      Assert.Equal(pricingResultsFields.PricingResultsBudgetColumnHeader, _pricingResultsPage.ReturnBudgetColumnHeader());
      Assert.Equal(pricingResultsFields.PricingResultsAcceptedPrice, _pricingResultsPage.ReturnAcceptedPrice());
      Assert.Equal(pricingResultsFields.PricingResultsDistributorPrice, _pricingResultsPage.ReturnLowestPriceDist1());
      Assert.Equal(pricingResultsFields.PricingResultsQuantity, _pricingResultsPage.ReturnQuantity());
      Assert.Equal(pricingResultsFields.PricingResultsSelectedCount, _pricingResultsPage.ReturnSelectedCount());
      Assert.Equal(pricingResultsFields.PricingResultsTotalBudget, _pricingResultsPage.ReturnTotalBudget());
      Assert.Equal(pricingResultsFields.PricingResultsTotalAcceptedPrice, _pricingResultsPage.ReturnTotalAcceptedPrice());
    }
  }
}
