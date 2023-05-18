using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.ItemLibrary;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.ItemLibrary
{
  public class ItemHelper
  {
    private ItemsPage _itemsPage;

    private Spinners _spinner;

    public ItemHelper(ItemsPage itemsPage, Spinners spinners)
    {
      _itemsPage = itemsPage;
      _spinner = spinners;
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

    public void TakeoffItem(ItemLibrary item, string quantity)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _itemsPage.ClickFirstDataRow();
      _itemsPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      switch (item.QuantityIs)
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
    }
  }
}
