using hcui_e2e.Helpers.WBS;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Xunit;

namespace hcui_e2e.Helpers.ItemLibrary
{
  public class ItemHelper
  {
    private ItemsPage _itemsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public ItemHelper(ItemsPage itemsPage, Spinners spinners, WBSHelper wbsHelper, WaitHelper waitHelper)
    {
      _itemsPage = itemsPage;
      _spinner = spinners;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    public void CheckItemExists(EstimateLineItemData item)
    {
      _itemsPage.DoubleClickItemListDisplayed();
      CommonStepsToValidateItem(item);
    }

    public void CreateItem(EstimateLineItemData item, bool quantityIs = false)
    {
      _itemsPage.DoubleClickItemListDisplayed();
      CommonStepsToCreateItemList(item, quantityIs);
    }

    public void CreateSecondItem(EstimateLineItemData item, bool quantityIs = false)
    {
      _itemsPage.DoubleClickSecondItemListDisplayed();
      CommonStepsToCreateItemList(item, quantityIs);
    }

    public void TakeoffItem(EstimateLineItemData item, string quantity)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _itemsPage.ClickFirstDataRow();
      _itemsPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      switch (item.MeasureType)
      {
        case "Count Based":
          _itemsPage.EnterDataInCountTextbox(quantity);
          break;

        case "Length Based":
          _itemsPage.EnterDataInLengthTextbox(quantity);
          break;

        default:
          _itemsPage.EnterDataInCountTextbox(quantity);
          _itemsPage.EnterDataInLengthTextbox(quantity);
          break;
      }
      if (item.WorkBreakdown != "")
      {
        _wbsHelper.SetWBSTag(item.WorkBreakdown);
      }
    }

    private void CommonStepsToCreateItemList(EstimateLineItemData item, bool quantityIs = false)
    {
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
      _itemsPage.ClickCreateItemButton();
      _itemsPage.EnterItemDescription(item.ItemDescription);
      _itemsPage.EnterCatalogueNumber(item.CatalogNumber);
      _itemsPage.EnterPrice(item.Price);
      _itemsPage.EnterLabor(item.Labor);
      _itemsPage.EnterPriceUnit(item.PriceUnit);
      _itemsPage.EnterLaborUnit(item.LaborUnit);
      if (item.SizeOne != "")
      {
        _itemsPage.EnterSizeOne(item.SizeOne);
      }
      if (item.SizeTwo != "")
      {
        _itemsPage.EnterSizeTwo(item.SizeTwo);
      }
      if (item.SizeThree != "")
      {
        _itemsPage.EnterSizeThree(item.SizeThree);
      }
      _itemsPage.EnterMaterial(item.Material);
      _itemsPage.EnterItemType(item.ItemType);
      _itemsPage.EnterManufacturer(item.Manufacturer);

      if (quantityIs == false)
      {
        _itemsPage.SelectCountQuantityIs(item.MeasureType);
      }
      else
      {
        _itemsPage.SelectLengthQuantityIs(item.MeasureType);
      }
      _itemsPage.ClickAddNewCustomItemButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void CommonStepsToValidateItem(EstimateLineItemData item)
    {
      Assert.Equal(item.CatalogNumber, _itemsPage.CatalogNumberDisplayed(0));
      Assert.Equal(item.ItemDescription, _itemsPage.ItemDescriptionDisplayed(0));
      Assert.Equal(item.Size, _itemsPage.ItemSizeDisplayed(0));
      Assert.Equal(item.Material, _itemsPage.ItemMaterialDisplayed(0));
      Assert.Equal(item.ItemType, _itemsPage.ItemItemTypeDisplayed(0));
      Assert.Equal(item.Price, _itemsPage.ItemPriceDisplayed(0));
      Assert.Equal(item.Labor, _itemsPage.ItemLaborDisplayed(0));
      Assert.Equal(item.PriceUnit, _itemsPage.ItemPriceUnitDisplayed(0));
      Assert.Equal(item.LaborUnit, _itemsPage.ItemLaborUnitDisplayed(0));
      Assert.Equal(item.MeasureType, _itemsPage.ItemQuantityIsDisplayed(0));
    }
  }
}
