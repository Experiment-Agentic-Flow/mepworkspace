using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using System.Runtime.CompilerServices;
using Xunit;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helpers.Takeoff.EstimateItems
{
  public class EstimateItemsHelper
  {
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private ContentSearchPage _contentSearchPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private CustomItemPage _customItemPage;
    private GraphicalTakeOffHelper.GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private Spinners _spinners;
    private TakeoffCustomItemSliderPage _takeoffCustomItemSliderPage;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public EstimateItemsHelper(
        ContentSearchPage contentSearchPage, Spinners spinners, GraphicalTakeOffHelper.GraphicalTakeOffHelper graphicalTakeOffHelper,
       WaitHelper waitHelper, WBSHelper wbsHelper, AuditTrailPage auditTrailPage,
      CanvasAnnotationHelper canvasAnnotationHelper, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage,
      CustomItemPage customItemPage, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      TakeoffCustomItemSliderPage takeoffCustomItemSliderPage
      )

    {
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _contentSearchPage = contentSearchPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemPage = customItemPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _spinners = spinners;
      _takeoffCustomItemSliderPage = takeoffCustomItemSliderPage;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    public void VerifyEstimateItemInEstimateItemsGrid(string regionIndustry, EstimateLineItemData estimateItemData, int lineItemRowindex)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(estimateItemData.CatalogNumber, _customItemPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(estimateItemData.ItemDescription, _customItemPage.ReturnTextForItemDescription(lineItemRowindex));
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        Assert.Equal(estimateItemData.Size, _customItemPage.ReturnTextForSize(lineItemRowindex));
      }
      Assert.Equal(estimateItemData.ItemType, _customItemPage.ReturnTextForItemType(lineItemRowindex));
      Assert.Equal(estimateItemData.Manufacturer, _customItemPage.ReturnTextForManufacturer(lineItemRowindex));
      Assert.Equal(estimateItemData.Price, _customItemPage.ReturnTextForPrice(lineItemRowindex));
      Assert.Equal(estimateItemData.Labor, _customItemPage.ReturnTextForLaborHrs(lineItemRowindex));
      Assert.Equal(estimateItemData.PriceUnit, _customItemPage.ReturnTextForPriceUnit(lineItemRowindex));
      Assert.Equal(estimateItemData.LaborUnit, _customItemPage.ReturnTextForLaborUnit(lineItemRowindex));
    }

    public void CreateAndCommitEstimateItem(string regionIndustry, EstimateLineItemData estimateItemData, bool companyWBS = false, string wbsTag = "WBS")
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.ClickCreateButton();
      _customItemPage.IsRepalceButtonDisabled();
      _customItemPage.IsCreateButtonDisabled();
      _createAndTakeoffItemSliderPage.EnterItemDescription(estimateItemData.ItemDescription);
      if (!string.IsNullOrEmpty(estimateItemData.Area))
      {
        _wbsHelper.SetWBSTag(estimateItemData.Area, estimateItemData);
      }
      _createAndTakeoffItemSliderPage.EnterCatalogueNumber(estimateItemData.CatalogNumber);
      _createAndTakeoffItemSliderPage.SelectItemIs(estimateItemData.MeasureType);
      _createAndTakeoffItemSliderPage.EnterQuantity(estimateItemData.Quantity);

      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        EnterSizeValues(estimateItemData);
        _createAndTakeoffItemSliderPage.EnterItemType(estimateItemData.ItemType);
      }

      _createAndTakeoffItemSliderPage.EnterManufacturer(estimateItemData.Manufacturer);

      if (companyWBS)
      {
        _wbsHelper.SetWBSTag(wbsTag, estimateItemData, true);
      }
      _createAndTakeoffItemSliderPage.EnterPrice(estimateItemData.Price);
      _createAndTakeoffItemSliderPage.EnterLabor(estimateItemData.Labor);

      _createAndTakeoffItemSliderPage.WaitForCommitButtonToBeVisible();

      _createAndTakeoffItemSliderPage.WaitForCancelButtonToBeVisible();

      _createAndTakeoffItemSliderPage.IsCommitButtonEnabled();

      _createAndTakeoffItemSliderPage.IsCancelButtonEnabled();

      _spinners.WaitForTinyBlueSpinnerToBeVisible(Times.FIVE_SECONDS);

      _spinners.WaitForTinyBlueSpinnerToBeInvisible();

      _createAndTakeoffItemSliderPage.ClickCreateAndCommitButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _createAndTakeoffItemSliderPage.WaitForItemDescriptionToBeVisible(estimateItemData.ItemDescription);
    }

    public void CreateEstimateItemUsingCoordinatesInTheCanvas
      (EstimateLineItemData estimateItemData, PointCoords[] drawingPointCoords, bool doneInSplit = false, bool takeoffPanel = false, bool cancelTakeoff = false)
    {
      _customItemPage.ClickCreateButton();
      _createAndTakeoffItemSliderPage.EnterItemDescription(estimateItemData.ItemDescription);
      if (!string.IsNullOrEmpty(estimateItemData.Area))
      {
        _wbsHelper.SetWBSTag(estimateItemData.Area, estimateItemData);
      }
      _createAndTakeoffItemSliderPage.EnterCatalogueNumber(estimateItemData.CatalogNumber);
      _createAndTakeoffItemSliderPage.SelectItemIs(estimateItemData.MeasureType);
      _waitHelper.PowerNap("large");
      if (doneInSplit)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointCoords);
        _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      }
      else
      {
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawingPointCoords);
      }
      _waitHelper.PowerNap("large");

      _createAndTakeoffItemSliderPage.EnterSizeOne(estimateItemData.SizeOne);
      _createAndTakeoffItemSliderPage.EnterSizeTwo(estimateItemData.SizeTwo);
      _createAndTakeoffItemSliderPage.EnterSizeThree(estimateItemData.SizeThree);
      _createAndTakeoffItemSliderPage.EnterItemType(estimateItemData.ItemType);
      _createAndTakeoffItemSliderPage.EnterManufacturer(estimateItemData.Manufacturer);
      _createAndTakeoffItemSliderPage.EnterPrice(estimateItemData.Price);
      _createAndTakeoffItemSliderPage.EnterLabor(estimateItemData.Labor);

      if (takeoffPanel)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
        if (cancelTakeoff == false)
        {
          _contentSearchPage.ClickCommitButton();
        }
        else
        {
          _contentSearchPage.ClickCancelButton();
        }
        _spinners.WaitForTinyBlueSpinnerToBeInvisible();
        _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
        _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      }
    }

    public void OpenCreateAndTakeoffEstimateItemSlider()
    {
      _auditTrailPage.ClickEstimateItemsLink();
      _customItemPage.ClickCreateButton();
    }

    public void RetakeoffEstimateItem(int lineItemIndex, string measureType, string quantity)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.ClickOnLineItem(lineItemIndex);
      _customItemPage.WaitForTakeoffButtonToBeClickableAndVisible();
      _customItemPage.ClickTakeoffButton();
      _createAndTakeoffItemSliderPage.SelectItemIs(measureType);
      _takeoffCustomItemSliderPage.EnterQuantity(quantity);
      _takeoffCustomItemSliderPage.ClickCommitButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void UpdateEstimateItem(EstimateLineItemData editEstimateItemData)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInCatalogNumberTextbox(editEstimateItemData.CatalogNumber);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInItemDescriptionTextbox(editEstimateItemData.ItemDescription);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInItemTypeTextbox(editEstimateItemData.ItemType);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInManufacturerTextbox(editEstimateItemData.Manufacturer);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInPriceTextbox(editEstimateItemData.Price);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInLaborTextbox(editEstimateItemData.Labor);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInPriceUnitTextbox(editEstimateItemData.PriceUnit);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _customItemPage.EnterDataInLaborUnitTextbox(editEstimateItemData.LaborUnit);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void EnterSizeValues(EstimateLineItemData estimateItemData)
    {
      if (!string.IsNullOrEmpty(estimateItemData.SizeOne))
      {
        _createAndTakeoffItemSliderPage.EnterSizeOne(estimateItemData.SizeOne);
      }

      if (!string.IsNullOrEmpty(estimateItemData.SizeTwo))
      {
        _createAndTakeoffItemSliderPage.EnterSizeTwo(estimateItemData.SizeTwo);
      }

      if (!string.IsNullOrEmpty(estimateItemData.SizeThree))
      {
        _createAndTakeoffItemSliderPage.EnterSizeThree(estimateItemData.SizeThree);
      }
    }
  }
}
