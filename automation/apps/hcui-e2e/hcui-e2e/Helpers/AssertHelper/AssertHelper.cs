using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData;
using Xunit;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helpers.AssertHelper
{
  public class AssertHelper
  {
    private AuditTrailPage _auditTrailPage;

    public AssertHelper(AuditTrailPage auditTrailPage)
    {
      _auditTrailPage = auditTrailPage;
    }

    public void AssertHelper_AuditTrailGrid(string regionIndustry, EstimateLineItemData estimateLineItemData, int lineItemRowindex)
    {
      Assert.Equal(estimateLineItemData.catalogueNumber, _auditTrailPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(estimateLineItemData.itemDescription, _auditTrailPage.ReturnTextForItemDescription(lineItemRowindex));
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        Assert.Equal(estimateLineItemData.sizes, _auditTrailPage.ReturnTextForSize(lineItemRowindex));
      }
      Assert.Equal(estimateLineItemData.manufacturer, _auditTrailPage.ReturnTextForManufacturer(lineItemRowindex));
      Assert.Equal(estimateLineItemData.drawing, _auditTrailPage.ReturnTextForDrawing(lineItemRowindex));
      if (estimateLineItemData.measure == "C")
      {
        Assert.Equal(estimateLineItemData.count, _auditTrailPage.ReturnTextForCount(lineItemRowindex));
      }
      else if (estimateLineItemData.measure == "L")
      {
        Assert.Equal(estimateLineItemData.length, _auditTrailPage.ReturnTextForLength(lineItemRowindex));
      }
      else
      {
        Assert.Equal(estimateLineItemData.count, _auditTrailPage.ReturnTextForCount(lineItemRowindex));
        Assert.Equal(estimateLineItemData.length, _auditTrailPage.ReturnTextForLength(lineItemRowindex));
      }
      if (estimateLineItemData.wbsTag != null)
      {
        Assert.Equal(estimateLineItemData.wbsTag, _auditTrailPage.ReturnTextForWorkBreakdown(lineItemRowindex));
      }
      Assert.Equal(estimateLineItemData.price, _auditTrailPage.ReturnTextForPrice(lineItemRowindex));
      Assert.Equal(estimateLineItemData.discountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(lineItemRowindex));
      Assert.Equal(estimateLineItemData.netPrice, _auditTrailPage.ReturnTextForNetPrice(lineItemRowindex));
      Assert.Equal(estimateLineItemData.labor, _auditTrailPage.ReturnTextForLaborHrs(lineItemRowindex));
      Assert.Equal(estimateLineItemData.priceUnit, _auditTrailPage.ReturnTextForPriceUnit(lineItemRowindex));
      Assert.Equal(estimateLineItemData.laborUnit, _auditTrailPage.ReturnTextForLaborUnit(lineItemRowindex));
      Assert.Equal(estimateLineItemData.totalPrice, _auditTrailPage.ReturnTextForTotalPrice(lineItemRowindex));
      Assert.Equal(estimateLineItemData.totalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(lineItemRowindex));
      Assert.Equal(estimateLineItemData.origin, _auditTrailPage.ReturnTextForOrigin(lineItemRowindex));
      Assert.Equal(estimateLineItemData.source, _auditTrailPage.ReturnTextForSource(lineItemRowindex));
    }
  }
}
