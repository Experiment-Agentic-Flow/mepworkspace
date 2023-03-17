using hcui_e2e.Pages.ItemLibrary;

namespace hcui_e2e.Helpers.ItemLibrary
{
  public class ItemHelper
  {

    private ItemsPage _itemsPage;


    public ItemHelper(ItemsPage itemsPage)
    {

      _itemsPage = itemsPage;

    }

    public void CreateItem(ItemLibrary region)
    {
      _itemsPage.DoubleClickItemListDisplayed();
      _itemsPage.ClickCreateItemButton();
      _itemsPage.EnterItemDescription(region.ItemDescription);
      _itemsPage.EnterCatalogueNumber(region.CatalogNumber);
      _itemsPage.EnterPrice(region.Price);
      _itemsPage.EnterLabor(region.Labor);
      _itemsPage.EnterPriceUnit(region.PriceUnit);
      _itemsPage.EnterLaborUnit(region.LaborUnit);
      _itemsPage.EnterSizeOne(region.SizeOne);
      _itemsPage.EnterSizeTwo(region.SizeTwo);
      _itemsPage.EnterSizeThree(region.SizeThree);
      _itemsPage.EnterMaterial(region.Material);
      _itemsPage.EnterItemType(region.ItemType);
      _itemsPage.EnterManufacturer(region.Manufacturer);
      _itemsPage.SelectCountQuantityIs(region.QuantityIs);
      _itemsPage.ClickAddNewCustomItemButton();
    }
  }
}
