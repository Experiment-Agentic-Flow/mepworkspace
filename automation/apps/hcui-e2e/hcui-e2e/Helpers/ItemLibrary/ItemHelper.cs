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

    public void CreateItem(ItemLibrary item, bool quantityIs = false)
    {
      _itemsPage.DoubleClickItemListDisplayed();
      _itemsPage.ClickCreateItemButton();
      _itemsPage.EnterItemDescription(item.ItemDescription);
      _itemsPage.EnterCatalogueNumber(item.CatalogNumber);
      _itemsPage.EnterPrice(item.Price);
      _itemsPage.EnterLabor(item.Labor);
      _itemsPage.EnterPriceUnit(item.PriceUnit);
      _itemsPage.EnterLaborUnit(item.LaborUnit);
      _itemsPage.EnterSizeOne(item.SizeOne);
      _itemsPage.EnterSizeTwo(item.SizeTwo);
      _itemsPage.EnterSizeThree(item.SizeThree);
      _itemsPage.EnterMaterial(item.Material);
      _itemsPage.EnterItemType(item.ItemType);
      _itemsPage.EnterManufacturer(item.Manufacturer);
     
      if (quantityIs == false)
      {
        _itemsPage.SelectCountQuantityIs(item.QuantityIs);
      }
      else
      {
        _itemsPage.SelectLengthQuantityIs(item.QuantityIs);
      }
      _itemsPage.ClickAddNewCustomItemButton();
    }
  }
}
