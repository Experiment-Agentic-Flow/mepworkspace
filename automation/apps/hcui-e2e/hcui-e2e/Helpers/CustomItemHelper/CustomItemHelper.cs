using hcui_e2e.Helpers.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using Xunit;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helpers.CustomItemHelper
{
  public class CustomItemHelper
  {
    private ActionsHelper _actionsHelper;
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private CustomItemPage _customItemPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private Spinners _spinners;
    private TakeoffCustomItemSliderPage _takeoffCustomItemSliderPage;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public CustomItemHelper(ActionsHelper actionsHelper, AuditTrailPage auditTrailPage,
      CanvasAnnotationHelper canvasAnnotationHelper, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage,
      CustomItemPage customItemPage, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      Spinners spinners, TakeoffCustomItemSliderPage takeoffCustomItemSliderPage,
      WaitHelper waitHelper, WBSHelper wbsHelper)
    {
      _actionsHelper = actionsHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemPage = customItemPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _spinners = spinners;
      _takeoffCustomItemSliderPage = takeoffCustomItemSliderPage;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    public void CheckCustomItemInCustomItemGrid(string regionIndustry, EstimateLineItemData customItemData, int lineItemRowindex)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(customItemData.CatalogNumber, _customItemPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(customItemData.ItemDescription, _customItemPage.ReturnTextForItemDescription(lineItemRowindex));
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        Assert.Equal(customItemData.Size, _customItemPage.ReturnTextForSize(lineItemRowindex));
      }
      Assert.Equal(customItemData.ItemType, _customItemPage.ReturnTextForItemType(lineItemRowindex));
      Assert.Equal(customItemData.Manufacturer, _customItemPage.ReturnTextForManufacturer(lineItemRowindex));
      Assert.Equal(customItemData.Price, _customItemPage.ReturnTextForPrice(lineItemRowindex));
      Assert.Equal(customItemData.Labor, _customItemPage.ReturnTextForLaborHrs(lineItemRowindex));
      Assert.Equal(customItemData.PriceUnit, _customItemPage.ReturnTextForPriceUnit(lineItemRowindex));
      Assert.Equal(customItemData.LaborUnit, _customItemPage.ReturnTextForLaborUnit(lineItemRowindex));
    }

    public void CreateAndCommitCustomItem(string regionIndustry, EstimateLineItemData customItemData)
    {
      _customItemPage.ClickCreateButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _createAndTakeoffItemSliderPage.EnterItemDescription(customItemData.ItemDescription);
      _createAndTakeoffItemSliderPage.EnterCatalogueNumber(customItemData.CatalogNumber);
      _createAndTakeoffItemSliderPage.SelectItemIs(customItemData.MeasureType);
      _createAndTakeoffItemSliderPage.EnterQuantity(customItemData.Quantity);

      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        EnterSizeValues(customItemData);
        _createAndTakeoffItemSliderPage.EnterItemType(customItemData.ItemType);
      }

      _createAndTakeoffItemSliderPage.EnterManufacturer(customItemData.Manufacturer);

      if (!string.IsNullOrEmpty(customItemData.WorkBreakdown))
      {
        _wbsHelper.SetWBSTag(customItemData.WorkBreakdown);
      }

      _createAndTakeoffItemSliderPage.EnterPrice(customItemData.Price);
      _createAndTakeoffItemSliderPage.EnterLabor(customItemData.Labor);
      _createAndTakeoffItemSliderPage.ClickCreateAndCommitButton();

      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _createAndTakeoffItemSliderPage.WaitForItemDescriptionToBeVisible(customItemData.ItemDescription);
    }

    public void CreateCustomItemUsingCoordinatesInTheCanvas
      (EstimateLineItemData customItemData, int[] xyCoords)
    {
      _customItemPage.ClickCreateButton();
      _createAndTakeoffItemSliderPage.EnterItemDescription(customItemData.ItemDescription);
      _createAndTakeoffItemSliderPage.EnterCatalogueNumber(customItemData.CatalogNumber);
      _createAndTakeoffItemSliderPage.SelectItemIs(customItemData.MeasureType);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");

      if (customItemData.WorkBreakdown != "")
      {
        _wbsHelper.SetWBSTag(customItemData.WorkBreakdown);
      }

      _createAndTakeoffItemSliderPage.EnterSizeOne(customItemData.SizeOne);
      _createAndTakeoffItemSliderPage.EnterSizeTwo(customItemData.SizeTwo);
      _createAndTakeoffItemSliderPage.EnterSizeThree(customItemData.SizeThree);
      _createAndTakeoffItemSliderPage.EnterItemType(customItemData.ItemType);
      _createAndTakeoffItemSliderPage.EnterManufacturer(customItemData.Manufacturer);
      _createAndTakeoffItemSliderPage.EnterPrice(customItemData.Price);
      _createAndTakeoffItemSliderPage.EnterLabor(customItemData.Labor);
    }

    public void OpenCreateAndTakeoffCustomItemSlider()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemPage.ClickCreateButton();
    }

    public void RetakeoffCustomItem(int lineItemIndex, string itemDescription, string meaureType, string quantity)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.ClickOnLineItem(lineItemIndex);
      _customItemPage.WaitForTakeoffButtonToBeClickableAndVisible();
      _customItemPage.ClickTakeoffButton();
      _createAndTakeoffItemSliderPage.SelectItemIs(meaureType);
      _takeoffCustomItemSliderPage.EnterQuantity(quantity);
      _takeoffCustomItemSliderPage.ClickCommitButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void UpdateCustomItem(EstimateLineItemData editCustomItemData)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInCatalogNumberTextbox(editCustomItemData.CatalogNumber);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInItemDescriptionTextbox(editCustomItemData.ItemDescription);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInItemTypeTextbox(editCustomItemData.ItemType);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInManufacturerTextbox(editCustomItemData.Manufacturer);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInPriceTextbox(editCustomItemData.Price);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInLaborTextbox(editCustomItemData.Labor);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInPriceUnitTextbox(editCustomItemData.PriceUnit);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInLaborUnitTextbox(editCustomItemData.LaborUnit);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void EnterSizeValues(EstimateLineItemData customItemData)
    {
      if (!string.IsNullOrEmpty(customItemData.SizeOne))
      {
        _createAndTakeoffItemSliderPage.EnterSizeOne(customItemData.SizeOne);
      }

      if (!string.IsNullOrEmpty(customItemData.SizeTwo))
      {
        _createAndTakeoffItemSliderPage.EnterSizeTwo(customItemData.SizeTwo);
      }

      if (!string.IsNullOrEmpty(customItemData.SizeThree))
      {
        _createAndTakeoffItemSliderPage.EnterSizeThree(customItemData.SizeThree);
      }
    }
  }
}
