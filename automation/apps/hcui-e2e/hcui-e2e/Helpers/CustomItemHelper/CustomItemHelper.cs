using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;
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

    public CustomItemHelper(CustomItemPage customItemPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, AuditTrailPage auditTrailPage, ActionsHelper actionsHelper)
    {
      _customItemPage = customItemPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _auditTrailPage = auditTrailPage;
      _actionsHelper = actionsHelper;
    }

    public void CreateAndCommitCustomItem(string regionIndustry, string itemDescription, string catalogueNumber, string itemIs, string quantity, string sizeOne, string sizeTwo, string sizeThree, string itemType, string manufacturer, string price, string labor)
    {
      _customItemPage.ClickCreateButton();

      _createAndTakeoffItemSliderPage.EnterItemDescription(itemDescription);
      _createAndTakeoffItemSliderPage.EnterCatalogueNumber(catalogueNumber);
      _createAndTakeoffItemSliderPage.SelectItemIsOption(itemIs);
      _createAndTakeoffItemSliderPage.EnterQuantity(quantity);
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        _createAndTakeoffItemSliderPage.EnterSizeOne(sizeOne);
        _createAndTakeoffItemSliderPage.EnterSizeTwo(sizeTwo);
        _createAndTakeoffItemSliderPage.EnterSizeThree(sizeThree);
        _createAndTakeoffItemSliderPage.EnterItemType(itemType);
      }
      else { }
      _createAndTakeoffItemSliderPage.EnterManufacturer(manufacturer);
      _createAndTakeoffItemSliderPage.EnterPrice(price);
      _createAndTakeoffItemSliderPage.EnterLabor(labor);
      _createAndTakeoffItemSliderPage.ClickCreateAndCommitButton();
      _createAndTakeoffItemSliderPage.WaitForItemDescriptionToBeVisible(itemDescription);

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
      _customItemPage.ClickOnTakeoffButton();
      _customItemPage.EnterDataInQuantityTextbox(quantity);
      _customItemPage.ClickCommitButton();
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
    public void AssertionHelperForCustomItemGrid(string regionIndustry, CustomItemsData customItemData,int lineItemRowindex)
    {
      Assert.Equal(_customItemPage.GetExpectedCellValue(regionIndustry, customItemData, CustomItemGridColumns.catalogNumber), _customItemPage.GetGridCellValue(lineItemRowindex, CustomItemGridColumns.catalogNumber));
      Assert.Equal(_customItemPage.GetExpectedCellValue(regionIndustry, customItemData, CustomItemGridColumns.itemDescription), _customItemPage.GetGridCellValue(lineItemRowindex, CustomItemGridColumns.itemDescription));
      if (!(regionIndustry == RegionIndustry.CHElec.ToString() || regionIndustry == RegionIndustry.CHMech.ToString()))
      {
        Assert.Equal(_customItemPage.GetExpectedCellValue(regionIndustry, customItemData, CustomItemGridColumns.sizes), _customItemPage.GetGridCellValue(lineItemRowindex, CustomItemGridColumns.sizes));
      }
      Assert.Equal(_customItemPage.GetExpectedCellValue(regionIndustry, customItemData, CustomItemGridColumns.itemType), _customItemPage.GetGridCellValue(lineItemRowindex, CustomItemGridColumns.itemType));
      Assert.Equal(_customItemPage.GetExpectedCellValue(regionIndustry, customItemData, CustomItemGridColumns.manufacturer), _customItemPage.GetGridCellValue(lineItemRowindex, CustomItemGridColumns.manufacturer));
      Assert.Equal(_customItemPage.GetExpectedCellValue(regionIndustry, customItemData, CustomItemGridColumns.unitPrice), _customItemPage.GetGridCellValue(lineItemRowindex, CustomItemGridColumns.unitPrice));
      Assert.Equal(_customItemPage.GetExpectedCellValue(regionIndustry, customItemData, CustomItemGridColumns.labor), _customItemPage.GetGridCellValue(lineItemRowindex, CustomItemGridColumns.labor));
      Assert.Equal(_customItemPage.GetExpectedCellValue(regionIndustry, customItemData, CustomItemGridColumns.priceQuantity), _customItemPage.GetGridCellValue(lineItemRowindex, CustomItemGridColumns.priceQuantity));
      Assert.Equal(_customItemPage.GetExpectedCellValue(regionIndustry, customItemData, CustomItemGridColumns.laborQuantity), _customItemPage.GetGridCellValue(lineItemRowindex, CustomItemGridColumns.laborQuantity));
    }
  }
}
