using hcui_e2e.Pages.ItemLibrary;

namespace hcui_e2e.Helpers.ItemLibrary
{
  public class ItemHelper
  {

    private CreateItemPage _createItemPage;


    public ItemHelper(CreateItemPage createItemPage)
    {

      _createItemPage = createItemPage;

    }

    public void CreateItem(ItemLibrary region)
    {
      _createItemPage.EnterItemDescription(region.ItemDescription);
      _createItemPage.EnterCatalogueNumber(region.CatalogNumber);
      _createItemPage.EnterPrice(region.Price);
      _createItemPage.EnterLabor(region.Labor);
      _createItemPage.EnterPriceUnit(region.PriceUnit);
      _createItemPage.EnterLaborUnit(region.LaborUnit);
      _createItemPage.EnterSizeOne(region.SizeOne);
      _createItemPage.EnterSizeTwo(region.SizeTwo);
      _createItemPage.EnterSizeThree(region.SizeThree);
      _createItemPage.EnterMaterial(region.Material);
      _createItemPage.EnterItemType(region.ItemType);
      _createItemPage.EnterManufacturer(region.Manufacturer);
      _createItemPage.SelectCountQuantityIs(region.QuantityIs);

    }



  }
}
