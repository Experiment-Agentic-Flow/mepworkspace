using hcui_e2e.Helpers.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using Xunit;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helpers.CustomItemHelper
{
  public class CustomItemHelper
  {
    private CustomItemPage _customItemPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private AuditTrailPage _auditTrailPage;
    private ActionsHelper _actionsHelper;
    private TakeoffCustomItemSliderPage _takeoffCustomItemSliderPage;
    private WBSHelper _wbsHelper;

    public CustomItemHelper(CustomItemPage customItemPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, AuditTrailPage auditTrailPage, ActionsHelper actionsHelper, TakeoffCustomItemSliderPage takeoffCustomItemSliderPage,WBSHelper wbsHelper)
    {
      _customItemPage = customItemPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _auditTrailPage = auditTrailPage;
      _actionsHelper = actionsHelper;
      _takeoffCustomItemSliderPage = takeoffCustomItemSliderPage;
      _wbsHelper = wbsHelper;
    }

    public void CreateAndCommitCustomItem(string regionIndustry, CustomItemsData customItemData)
    {
      _customItemPage.ClickCreateButton();
      _createAndTakeoffItemSliderPage.EnterItemDescription(customItemData.itemDescription);
      _createAndTakeoffItemSliderPage.EnterCatalogueNumber(customItemData.catalogueNumber);
      _createAndTakeoffItemSliderPage.SelectItemIs(customItemData.itemIs);
      _createAndTakeoffItemSliderPage.EnterQuantity(customItemData.quantity);
      if (customItemData.wbsTag != "")
      {
        _wbsHelper.SetWBSTag(customItemData.wbsTag);
      }
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        _createAndTakeoffItemSliderPage.EnterSizeOne(customItemData.sizeOne);
        _createAndTakeoffItemSliderPage.EnterSizeTwo(customItemData.sizeTwo);
        _createAndTakeoffItemSliderPage.EnterSizeThree(customItemData.sizeThree);
        _createAndTakeoffItemSliderPage.EnterItemType(customItemData.itemType);
      }
      else { }
      _createAndTakeoffItemSliderPage.EnterManufacturer(customItemData.manufacturer);
      _createAndTakeoffItemSliderPage.EnterPrice(customItemData.price);
      _createAndTakeoffItemSliderPage.EnterLabor(customItemData.labor);
      _createAndTakeoffItemSliderPage.ClickCreateAndCommitButton();
      _createAndTakeoffItemSliderPage.WaitForItemDescriptionToBeVisible(customItemData.itemDescription);

    }
    public void OpenCreateAndCommitCustomItemSlider()
    {
      if (_actionsHelper.GetUrl() == ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimate-takeoff/audit-trail")
      {
        _auditTrailPage.ClickCustomItemsLink();
      }
      else { }
      _customItemPage.ClickCreateButton();
    }
    public void CancelCreateAndCommitCustomItem()
    {
      _createAndTakeoffItemSliderPage.ClickCancelButton();
    }
    public void RetakeoffCustomItem(string regionIndustry, int lineItemIndex,string itemDescription,string quantity)
    {
      _customItemPage.ClickOnLineItem(lineItemIndex);
      _customItemPage.WaitForTakeoffButtonToBeClickableAndVisible();
      _customItemPage.ClickTakeoffButton();
      _takeoffCustomItemSliderPage.EnterQuantity(quantity);
      _takeoffCustomItemSliderPage.ClickCommitButton();
      _createAndTakeoffItemSliderPage.WaitForItemDescriptionToBeVisible(itemDescription);
    }
    public void UpdateCustomItem(string regionIndustry, CustomItemsData editCustomItemData)
    {
      _customItemPage.EnterNewValueInGridCell(regionIndustry, editCustomItemData, 0, CustomItemGridColumns.catalogNumber);
      _customItemPage.EnterNewValueInGridCell(regionIndustry, editCustomItemData, 0, CustomItemGridColumns.itemDescription);
      /*if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        _customItemPage.EnterNewValueInGridCell(regionIndustry, editCustomItemData, 0, CustomItemGridColumns.sizes);
      }*/
      _customItemPage.EnterNewValueInGridCell(regionIndustry, editCustomItemData, 0, CustomItemGridColumns.itemType);
      _customItemPage.EnterNewValueInGridCell(regionIndustry, editCustomItemData, 0, CustomItemGridColumns.manufacturer);
      _customItemPage.EnterNewValueInGridCell(regionIndustry, editCustomItemData, 0, CustomItemGridColumns.unitPrice);
      _customItemPage.EnterNewValueInGridCell(regionIndustry, editCustomItemData, 0, CustomItemGridColumns.labor);
      _customItemPage.EnterNewValueInGridCell(regionIndustry, editCustomItemData, 0, CustomItemGridColumns.priceQuantity);
      _customItemPage.EnterNewValueInGridCell(regionIndustry, editCustomItemData, 0, CustomItemGridColumns.laborQuantity);
    }

    public void CheckCustomItemInCustomItemGrid(string regionIndustry, CustomItemsData customItemData,int lineItemRowindex)
    {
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

  }
}
