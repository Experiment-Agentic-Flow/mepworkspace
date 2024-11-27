using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Typicals;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Xunit;

namespace hcui_e2e.Helpers.Typicals
{
  public class TypicalsHelper
  {
    private TypicalsPage _typicalsPage;
    private AuditTrailPage _auditTrailPage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;
    private Toast _toastPage;
    private int index = 1;
    private int[] xyCoords = { 0, 0, 500, 0 };
    private ActionsHelper _actionsHelper;
    public TypicalsHelper(TypicalsPage typicalsPage, AuditTrailPage auditTrailPage, Spinners spinners, WaitHelper waitHelper, Toast toastPage, ActionsHelper actionsHelper)
    {
      _typicalsPage = typicalsPage;
      _auditTrailPage = auditTrailPage;
      _spinners = spinners;
      _waitHelper = waitHelper;
      _toastPage = toastPage;
      _actionsHelper = actionsHelper;
    }

    public void CreateTypical(int noofLineItems, EstimateLineItemData typicalsData,string wbsTag)
    {
      SelectItemsAndOpenCreateTypicalDialog(noofLineItems);
      _typicalsPage.EnterTypicalName(typicalsData.TypicalName);
      _typicalsPage.SelectWBSCategory("Area");
      _typicalsPage.WaitForWbsGridToBeVisible();
      _typicalsPage.EnterQuantityForWbsTag(wbsTag, typicalsData.Quantity);
      _typicalsPage.ClickCreateButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _toastPage.WaitForToastSuccessToBeVisible();
      _toastPage.WaitForToastSuccessToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }

    public void SelectItemsAndOpenCreateTypicalDialog(int noofLineItems)
    {
      _auditTrailPage.ClickOnMultipleLineItem(noofLineItems);
      _typicalsPage.ClickTypicalIcon();
      _typicalsPage.WaitForSmallSpinnerInTypicalDropdownToBeInvisible();
      _typicalsPage.ClickCreateTypicalButton();
    }

    public void SelectTypicalAndOpenEditTypicalDialog(int lineItemIndex)
    {
      _auditTrailPage.ClickOnLineItem(lineItemIndex);
      _typicalsPage.ClickEditTypicalIcon();
      _typicalsPage.WaitForItemsGridToBeVisible();
    }

    public void DeleteItemFromTypicalItemsGrid(int indexToDelete)
    {
      _waitHelper.PowerNap("large");
      _typicalsPage.ClickOnLineItem(indexToDelete);
      _typicalsPage.ClickOnDeleteIcon();
    }
    public void CreateTypicalOnlyWithName(EstimateLineItemData typicalsData)
    {
      _typicalsPage.EnterTypicalName(typicalsData.TypicalName);
      _typicalsPage.ClickCreateButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _toastPage.WaitForToastSuccessToBeVisible();
      _toastPage.WaitForToastSuccessToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }

    public void AddItemToExistingTypical(int lineItemIndex, EstimateLineItemData typicalsData)
    {
      _auditTrailPage.ClickOnLineItem(lineItemIndex);
      _typicalsPage.ClickTypicalIcon();
      _typicalsPage.WaitForSmallSpinnerInTypicalDropdownToBeInvisible();
      _typicalsPage.ClickOnExistingTypicalFromList(typicalsData.TypicalName);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }
    public void AssertHelper_TypicalItemGrid(string regionIndustry, EstimateLineItemData estimateLineItemData, int lineItemRowindex, bool companyWBS = false, string wbsTag = "WBS", bool scrollRequired = true)
    {
      Assert.Equal(estimateLineItemData.CatalogNumber, _typicalsPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(estimateLineItemData.ItemDescription, _typicalsPage.ReturnTextForItemDescription(lineItemRowindex));
      if (!(regionIndustry == Hooks.RegionHooks.RegionIndustry.CHElec.ToString() || regionIndustry == Hooks.RegionHooks.RegionIndustry.CHMech.ToString()))
      {
        Assert.Equal(estimateLineItemData.Size, _typicalsPage.ReturnTextForSize(lineItemRowindex));
      }
      Assert.Equal(estimateLineItemData.Manufacturer, _typicalsPage.ReturnTextForManufacturer(lineItemRowindex));

      Assert.Equal(estimateLineItemData.Drawing, _typicalsPage.ReturnTextForDrawing(lineItemRowindex));

      if (scrollRequired)
      {
        _typicalsPage.ClickScrollBar(estimateLineItemData.Drawing == "No drawing" ? index : index + 1);
        _typicalsPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      if (estimateLineItemData.MeasureType == "Count Based")
      {
        Assert.Equal(estimateLineItemData.Count, _typicalsPage.ReturnTextForCount(lineItemRowindex));
      }
      else if (estimateLineItemData.MeasureType == "Length Based")
      {
        Assert.Equal(estimateLineItemData.Length, _typicalsPage.ReturnTextForLength(lineItemRowindex));
      }
      else
      {
        Assert.Equal(estimateLineItemData.Count, _typicalsPage.ReturnTextForCount(lineItemRowindex));
        Assert.Equal(estimateLineItemData.Length, _typicalsPage.ReturnTextForLength(lineItemRowindex));
      }
      if (!string.IsNullOrEmpty(estimateLineItemData.Area))
      {
        Assert.Equal(estimateLineItemData.Area, _typicalsPage.ReturnTextForArea(lineItemRowindex));
      }
      if (companyWBS)
      {
        Assert.Equal(wbsTag, _typicalsPage.ReturnTextForArea(lineItemRowindex));
      }
      Assert.Equal(estimateLineItemData.Price, _typicalsPage.ReturnTextForPrice(lineItemRowindex));
      Assert.Equal(estimateLineItemData.DiscountMultiplier, _typicalsPage.ReturnTextForDiscountMultiplier(lineItemRowindex));
      Assert.Equal(estimateLineItemData.NetPrice, _typicalsPage.ReturnTextForNetPrice(lineItemRowindex));
      Assert.Equal(estimateLineItemData.Labor, _typicalsPage.ReturnTextForLaborHrs(lineItemRowindex));
      Assert.Equal(estimateLineItemData.PriceUnit, _typicalsPage.ReturnTextForPriceUnit(lineItemRowindex));
      Assert.Equal(estimateLineItemData.LaborUnit, _typicalsPage.ReturnTextForLaborUnit(lineItemRowindex));
      Assert.Equal(estimateLineItemData.TotalPrice, _typicalsPage.ReturnTextForTotalPrice(lineItemRowindex));
      Assert.Equal(estimateLineItemData.TotalLabor, _typicalsPage.ReturnTextForTotalLaborHrs(lineItemRowindex));
      Assert.Equal(estimateLineItemData.Origin, _typicalsPage.ReturnTextForOrigin(lineItemRowindex));
      Assert.Equal(estimateLineItemData.Source, _typicalsPage.ReturnTextForSource(lineItemRowindex));
      if (scrollRequired)
      {
        _typicalsPage.ClickScrollBar(estimateLineItemData.Drawing == "No drawing" ? index : index + 1);
        _typicalsPage.MoveSummaryScrollbarToLeft(xyCoords);
      }
    }
  }
}
