using hcui_e2e.Helpers.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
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
    private Spinners _spinners;
    private TakeoffCustomItemSliderPage _takeoffCustomItemSliderPage;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public CustomItemHelper(ActionsHelper actionsHelper, AuditTrailPage auditTrailPage,
      CanvasAnnotationHelper canvasAnnotationHelper, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage,
      CustomItemPage customItemPage, Spinners spinners, TakeoffCustomItemSliderPage takeoffCustomItemSliderPage,
      WaitHelper waitHelper, WBSHelper wbsHelper)
    {
      _actionsHelper = actionsHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemPage = customItemPage;
      _spinners = spinners;
      _takeoffCustomItemSliderPage = takeoffCustomItemSliderPage;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    public void CheckCustomItemInCustomItemGrid(string regionIndustry, EstimateLineItemData customItemData, int lineItemRowindex)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(customItemData.catalogueNumber, _customItemPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(customItemData.itemDescription, _customItemPage.ReturnTextForItemDescription(lineItemRowindex));
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        Assert.Equal(customItemData.sizes, _customItemPage.ReturnTextForSize(lineItemRowindex));
      }
      Assert.Equal(customItemData.itemType, _customItemPage.ReturnTextForItemType(lineItemRowindex));
      Assert.Equal(customItemData.manufacturer, _customItemPage.ReturnTextForManufacturer(lineItemRowindex));
      Assert.Equal(customItemData.price, _customItemPage.ReturnTextForPrice(lineItemRowindex));
      Assert.Equal(customItemData.labor, _customItemPage.ReturnTextForLaborHrs(lineItemRowindex));
      Assert.Equal(customItemData.priceUnit, _customItemPage.ReturnTextForPriceUnit(lineItemRowindex));
      Assert.Equal(customItemData.laborUnit, _customItemPage.ReturnTextForLaborUnit(lineItemRowindex));
    }

    public void CreateAndCommitCustomItem(string regionIndustry, EstimateLineItemData customItemData)
    {
      _customItemPage.ClickCreateButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _createAndTakeoffItemSliderPage.SelectItemIs(customItemData.itemIs);
      _createAndTakeoffItemSliderPage.EnterQuantity(customItemData.quantity);
      _createAndTakeoffItemSliderPage.EnterItemDescription(customItemData.itemDescription);
      _createAndTakeoffItemSliderPage.EnterCatalogueNumber(customItemData.catalogueNumber);
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        _createAndTakeoffItemSliderPage.EnterSizeOne(customItemData.sizeOne);
        _createAndTakeoffItemSliderPage.EnterSizeTwo(customItemData.sizeTwo);
        _createAndTakeoffItemSliderPage.EnterSizeThree(customItemData.sizeThree);
        _createAndTakeoffItemSliderPage.EnterItemType(customItemData.itemType);
      }
      else { }
      _createAndTakeoffItemSliderPage.EnterManufacturer(customItemData.manufacturer);
      if (customItemData.wbsTag != "")
      {
        _wbsHelper.SetWBSTag(customItemData.wbsTag);
      }
      _createAndTakeoffItemSliderPage.EnterPrice(customItemData.price);
      _createAndTakeoffItemSliderPage.EnterLabor(customItemData.labor);
      _createAndTakeoffItemSliderPage.ClickCreateAndCommitButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _createAndTakeoffItemSliderPage.WaitForItemDescriptionToBeVisible(customItemData.itemDescription);
    }

    public void CreateCustomItemUsingCoordinatesInTheCanvas
      (EstimateLineItemData customItemData, int[] xyCoords)
    {
      _customItemPage.ClickCreateButton();
      _createAndTakeoffItemSliderPage.EnterItemDescription(customItemData.itemDescription);
      _createAndTakeoffItemSliderPage.EnterCatalogueNumber(customItemData.catalogueNumber);
      _createAndTakeoffItemSliderPage.SelectItemIs(customItemData.itemIs);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");

      if (customItemData.wbsTag != "")
      {
        _wbsHelper.SetWBSTag(customItemData.wbsTag);
      }

      _createAndTakeoffItemSliderPage.EnterSizeOne(customItemData.sizeOne);
      _createAndTakeoffItemSliderPage.EnterSizeTwo(customItemData.sizeTwo);
      _createAndTakeoffItemSliderPage.EnterSizeThree(customItemData.sizeThree);
      _createAndTakeoffItemSliderPage.EnterItemType(customItemData.itemType);
      _createAndTakeoffItemSliderPage.EnterManufacturer(customItemData.manufacturer);
      _createAndTakeoffItemSliderPage.EnterPrice(customItemData.price);
      _createAndTakeoffItemSliderPage.EnterLabor(customItemData.labor);
    }

    public void OpenCreateAndTakeoffCustomItemSlider()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemPage.ClickCreateButton();
    }

    public void RetakeoffCustomItem(int lineItemIndex, string itemDescription, string itemIs, string quantity)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.ClickOnLineItem(lineItemIndex);
      _customItemPage.WaitForTakeoffButtonToBeClickableAndVisible();
      _customItemPage.ClickTakeoffButton();
      _createAndTakeoffItemSliderPage.SelectItemIs(itemIs);
      _takeoffCustomItemSliderPage.EnterQuantity(quantity);
      _takeoffCustomItemSliderPage.ClickCommitButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void UpdateCustomItem(EstimateLineItemData editCustomItemData)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInCatalogNumberTextbox(editCustomItemData.catalogueNumber);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInItemDescriptionTextbox(editCustomItemData.itemDescription);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInItemTypeTextbox(editCustomItemData.itemType);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInManufacturerTextbox(editCustomItemData.manufacturer);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInPriceTextbox(editCustomItemData.price);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInLaborTextbox(editCustomItemData.labor);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInPriceUnitTextbox(editCustomItemData.priceUnit);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInLaborUnitTextbox(editCustomItemData.laborUnit);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }
  }
}
