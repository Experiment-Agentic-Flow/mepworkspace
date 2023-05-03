using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.core.Pages;
using Xunit;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class AuditTrailHelper
  {
    private AuditTrailPage _auditTrailPage;
    private Spinners _spinner;
  
    public AuditTrailHelper(AuditTrailPage auditTrailPage, Spinners spinner)
    {
      _auditTrailPage = auditTrailPage;
      _spinner = spinner;
    }

    public void DeleteItemFromAuditTrail(int index)
    {
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.WaitForDeleteIconToBeClickableAndVisible();
      _auditTrailPage.ClickOnDeleteIcon();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
      _auditTrailPage.WaitForNoDataTextToBeVisible();
    }

    //change the references to AssertHelper_AuditTrailGrid method in the AssertHelper.cs
    public void CheckItemInAuditTrailGrid(string regionIndustry, CustomItemsData customItemData, int lineItemRowindex)
    {
      Assert.Equal(customItemData.catalogueNumber, _auditTrailPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(customItemData.itemDescription, _auditTrailPage.ReturnTextForItemDescription(lineItemRowindex));
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        Assert.Equal(customItemData.sizes, _auditTrailPage.ReturnTextForSize(lineItemRowindex));
      }
      Assert.Equal(customItemData.drawing, _auditTrailPage.ReturnTextForDrawing(lineItemRowindex));
      if (customItemData.measure == "C")
      {
        Assert.Equal(customItemData.count, _auditTrailPage.ReturnTextForCount(lineItemRowindex));
      }
      else if(customItemData.measure == "L")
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
    public void SelectAnItemToReplace(int index)
    {
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.WaitForReplaceIconToBeClickableAndVisible();
      _auditTrailPage.ClickOnReplaceIcon();
    }
  }
}
