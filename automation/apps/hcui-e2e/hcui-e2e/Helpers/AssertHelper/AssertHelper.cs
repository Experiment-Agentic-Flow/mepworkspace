using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData.CustomItems;
using hcui_e2e.TestData.Summary;
using Xunit;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helpers.AssertHelper
{
  public class AssertHelper
  {
    private AuditTrailPage _auditTrailPage;
    private SummaryPage _summaryPage;

    public AssertHelper(AuditTrailPage auditTrailPage, SummaryPage summaryPage)
    {
      _auditTrailPage = auditTrailPage;
      _summaryPage = summaryPage;
    }

    public void AssertHelper_AuditTrailGrid(string regionIndustry, CustomItemsData customItemData, int lineItemRowindex)
    {
      Assert.Equal(customItemData.catalogueNumber, _auditTrailPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(customItemData.itemDescription, _auditTrailPage.ReturnTextForItemDescription(lineItemRowindex));
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        Assert.Equal(customItemData.sizes, _auditTrailPage.ReturnTextForSize(lineItemRowindex));
      }
      Assert.Equal(customItemData.manufacturer, _auditTrailPage.ReturnTextForManufacturer(lineItemRowindex));
      Assert.Equal(customItemData.drawing, _auditTrailPage.ReturnTextForDrawing(lineItemRowindex));
      if (customItemData.measure == "C")
      {
        Assert.Equal(customItemData.count, _auditTrailPage.ReturnTextForCount(lineItemRowindex));
      }
      else if (customItemData.measure == "L")
      {
        Assert.Equal(customItemData.length, _auditTrailPage.ReturnTextForLength(lineItemRowindex));
      }
      else
      {
        Assert.Equal(customItemData.count, _auditTrailPage.ReturnTextForCount(lineItemRowindex));
        Assert.Equal(customItemData.length, _auditTrailPage.ReturnTextForLength(lineItemRowindex));
      }
      if (customItemData.wbsTag != null)
      {
        Assert.Equal(customItemData.wbsTag, _auditTrailPage.ReturnTextForWorkBreakdown(lineItemRowindex));
      }
      Assert.Equal(customItemData.price, _auditTrailPage.ReturnTextForPrice(lineItemRowindex));
      Assert.Equal(customItemData.discountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(lineItemRowindex));
      Assert.Equal(customItemData.netPrice, _auditTrailPage.ReturnTextForNetPrice(lineItemRowindex));
      Assert.Equal(customItemData.labor, _auditTrailPage.ReturnTextForLaborHrs(lineItemRowindex));
      Assert.Equal(customItemData.priceUnit, _auditTrailPage.ReturnTextForPriceUnit(lineItemRowindex));
      Assert.Equal(customItemData.laborUnit, _auditTrailPage.ReturnTextForLaborUnit(lineItemRowindex));
      Assert.Equal(customItemData.totalPrice, _auditTrailPage.ReturnTextForTotalPrice(lineItemRowindex));
      Assert.Equal(customItemData.totalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(lineItemRowindex));
      Assert.Equal(customItemData.origin, _auditTrailPage.ReturnTextForOrigin(lineItemRowindex));
      Assert.Equal(customItemData.source, _auditTrailPage.ReturnTextForSource(lineItemRowindex));
    }

    public void AssertHelper_SummaryGrid(string regionIndustry, SummaryGridData summaryGridData, int lineItemRowindex)
    {
      Assert.Equal(summaryGridData.ItemType, _summaryPage.ReturnTextForItemType(lineItemRowindex));
      Assert.Equal(summaryGridData.CatalogNumber, _summaryPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(summaryGridData.ItemDescription, _summaryPage.ReturnTextForItemDescription(lineItemRowindex));
      Assert.Equal(summaryGridData.Size, _summaryPage.ReturnTextForSizeString(lineItemRowindex));
      Assert.Equal(summaryGridData.Manufacturer, _summaryPage.ReturnTextForManufacturer(lineItemRowindex));
      Assert.Equal(summaryGridData.Supplier, _summaryPage.ReturnTextForSupplier(lineItemRowindex));
      Assert.Equal(summaryGridData.QuoteRequest, _summaryPage.ReturnTextForQuotes(lineItemRowindex));
      Assert.Equal(summaryGridData.Quantity, _summaryPage.ReturnTextForQuantity(lineItemRowindex));
      Assert.Equal(summaryGridData.Price, _summaryPage.ReturnTextForUnitPrice(lineItemRowindex));
      Assert.Equal(summaryGridData.DiscountMultiplier, _summaryPage.ReturnTextForDiscountMultiplier(lineItemRowindex));
      Assert.Equal(summaryGridData.NetPrice, _summaryPage.ReturnTextForNetPrice(lineItemRowindex));
      Assert.Equal(summaryGridData.LaborHrs, _summaryPage.ReturnTextForLabor(lineItemRowindex));
      Assert.Equal(summaryGridData.PriceUnit, _summaryPage.ReturnTextForPriceQuantity(lineItemRowindex));
      Assert.Equal(summaryGridData.LaborUnit, _summaryPage.ReturnTextForLaborQuantity(lineItemRowindex));
      Assert.Equal(summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPrice(lineItemRowindex));
      Assert.Equal(summaryGridData.TotalLaborHrs, _summaryPage.ReturnTextForTotalLabor(lineItemRowindex));
    }
  }
}
