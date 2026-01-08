using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Typicals;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using System.Collections.Generic;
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
    private AuditTrailHelper _auditTrailHelper;
    private int index = 0;
    private int[] xyCoords = { 0, 0, 500, 0 };

    public TypicalsHelper(TypicalsPage typicalsPage, AuditTrailPage auditTrailPage, Spinners spinners, WaitHelper waitHelper, Toast toastPage,AuditTrailHelper auditTrailHelper)
    {
      _typicalsPage = typicalsPage;
      _auditTrailPage = auditTrailPage;
      _spinners = spinners;
      _waitHelper = waitHelper;
      _toastPage = toastPage;
      _auditTrailHelper = auditTrailHelper;
    }

    public void SelectTypicalAndOpenEditTypicalDialog(int lineItemIndex)
    {
      _auditTrailPage.ClickOnLineItem(lineItemIndex);
      _typicalsPage.ClickEditTypicalIcon();
      _typicalsPage.WaitForItemsGridToBeVisible();
    }

    public void DeleteItemFromTypicalItemsGrid(int noOfIndex,int noOfItemToDelete)
    {
      _waitHelper.PowerNap("large");
      for(int i=0;i<noOfItemToDelete;i++)
      {
        _typicalsPage.ClickOnLineItem(noOfIndex);
        _typicalsPage.ClickOnDeleteIcon();
      }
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
    public void EditTypical(int typicalIndex, List<int> listOfItemIndex, EstimateLineItemData typicalsData, string wbsCategory,string wbsTag,bool deleteItem = true)
    {
      SelectTypicalAndOpenEditTypicalDialog(typicalIndex);
      if (!string.IsNullOrEmpty(typicalsData.TypicalName))
      {
        _typicalsPage.EditTypicalName(typicalsData.TypicalName);
      }
      _waitHelper.PowerNap("medium");
      _typicalsPage.SelectWBSCategory(wbsCategory);
      _typicalsPage.WaitForWbsGridToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      if (!string.IsNullOrEmpty(typicalsData.Quantity))
      {
        _typicalsPage.EnterQuantityForWbsTag(wbsTag, typicalsData.Quantity);
      }
      if (deleteItem)
      {
        DeleteItemsFromTypicalItemsGridByIndex(listOfItemIndex);
      }
      _typicalsPage.ClickSaveTypicalButton();
      _spinners.WaitForTinyBlueSpinnerToBeVisible();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _toastPage.WaitForToastSuccessToBeVisible();
      _toastPage.WaitForToastSuccessToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }
    public void VerifyEditTypicalDialog(EstimateLineItemData typicalsData,string wbsCategory, string wbsTag, EstimateLineItemData estimateLineItemData)
    {
      _typicalsPage.ClickEditTypicalIcon();
      _typicalsPage.WaitForItemsGridToBeVisible();
      Assert.Equal(typicalsData.TypicalName, _typicalsPage.ReturnTypicalName());
      Assert.Equal(wbsCategory, _typicalsPage.ReturnSelectedWbsCategory());
      Assert.Equal(typicalsData.Quantity, _typicalsPage.ReturnQuantityForWbsTag(wbsTag));
      Assert.Equal(estimateLineItemData.ItemDescription, _typicalsPage.ReturnTextForItemDescription(0));
      _typicalsPage.ClickScrollBar(index);
      _typicalsPage.MoveSummaryScrollbarToRight(xyCoords);
      Assert.Equal(estimateLineItemData.NetPrice, _typicalsPage.ReturnTextForNetPrice(0));
      Assert.Equal(estimateLineItemData.TotalPrice, _typicalsPage.ReturnTextForTotalPrice(0));
    }
    public void CreateTypicalWithNameWbsCategory(EstimateLineItemData typicalsData)
    {
      _typicalsPage.EnterTypicalName(typicalsData.TypicalName);
      _typicalsPage.SelectWBSCategory("Area");
      _typicalsPage.WaitForWbsGridToBeVisible();
      _typicalsPage.ClickCreateButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _toastPage.WaitForToastSuccessToBeVisible();
      _toastPage.WaitForToastSuccessToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }

    public void CreateTypical(List<int> listOfItemIndex, EstimateLineItemData typicalsData, string wbsTag)
    {
      SelectItemsAndOpenCreateTypicalDialog(listOfItemIndex);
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

    public void SelectItemsAndOpenCreateTypicalDialog(List<int> listOfItemIndex)
    {
      _auditTrailPage.ClickOnMultipleLineItemByIndex(listOfItemIndex);
      _typicalsPage.ClickTypicalIcon();
      _typicalsPage.WaitForSmallSpinnerInTypicalDropdownToBeInvisible();
      _typicalsPage.ClickCreateTypicalButton();
    }
    public void VerifyUpdatedPriceValuesInEditTypicalDialog(EstimateLineItemData estimateLineItemData, int rowindex)
    {
      Assert.Equal(estimateLineItemData.NetPrice, _typicalsPage.ReturnTextForNetPrice(rowindex));
      Assert.Equal(estimateLineItemData.TotalPrice, _typicalsPage.ReturnTextForTotalPrice(rowindex));
      Assert.Equal(estimateLineItemData.DiscountMultiplier, _typicalsPage.ReturnTextForDiscountMultiplier(rowindex));
      Assert.Equal(estimateLineItemData.Labor, _typicalsPage.ReturnTextForLaborHrs(rowindex));
      Assert.Equal(estimateLineItemData.TotalLabor, _typicalsPage.ReturnTextForTotalLaborHrs(rowindex));
    }

    public void AddItemToExistingTypicalInGraphical(List<int> listOfItemIndex, EstimateLineItemData typicalsData)
    {
      _auditTrailPage.ClickOnMultipleLineItemByIndex(listOfItemIndex);
      _typicalsPage.ClickTypicalIcon();
      _typicalsPage.WaitForSmallSpinnerInTypicalDropdownToBeInvisible();
      _typicalsPage.ClickOnExistingTypicalFromList(typicalsData.TypicalName);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }

    public void DeleteItemsFromTypicalItemsGridByIndex(List<int> listOfItemIndex)
    {
      _typicalsPage.ClickOnMultipleLineItemByIndex(listOfItemIndex);
      _typicalsPage.ClickOnDeleteIcon();
    }

    public void DeleteLengthItemsWithBendsFromCreateTypicalDialogAndCreateATypical(EstimateLineItemData typicalsData, int noOfItemsToDelete)
    {
      _typicalsPage.EnterTypicalName(typicalsData.TypicalName);
      _typicalsPage.SelectWBSCategory("Area");
      _typicalsPage.WaitForWbsGridToBeVisible();
      _typicalsPage.EnterQuantityForWbsTag("Area 1", typicalsData.Quantity);
       DeleteItemFromTypicalItemsGrid(0, noOfItemsToDelete);
      _typicalsPage.ClickCreateButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _toastPage.WaitForToastSuccessToBeVisible();
      _toastPage.WaitForToastSuccessToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }

    public void VerifyEditTypicalDialogBasedOnIndex(EstimateLineItemData typicalsData, string wbsCategory, string wbsTag, EstimateLineItemData estimateLineItemData,int rowindex)
    {
      _typicalsPage.ClickEditTypicalIcon();
      _typicalsPage.WaitForItemsGridToBeVisible();
      Assert.Equal(typicalsData.TypicalName, _typicalsPage.ReturnTypicalName());
      Assert.Equal(wbsCategory, _typicalsPage.ReturnSelectedWbsCategory());
      Assert.Equal(typicalsData.Quantity, _typicalsPage.ReturnQuantityForWbsTag(wbsTag));
      Assert.Equal(estimateLineItemData.ItemDescription, _typicalsPage.ReturnTextForItemDescription(rowindex));
      Assert.Equal(estimateLineItemData.NetPrice, _typicalsPage.ReturnTextForNetPrice(rowindex));
      Assert.Equal(estimateLineItemData.TotalPrice, _typicalsPage.ReturnTextForTotalPrice(rowindex));
    }
  }
}
