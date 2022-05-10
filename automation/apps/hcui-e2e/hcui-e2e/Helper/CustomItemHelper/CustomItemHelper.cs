using hcui_e2e.Pages.CustomItem;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helper.CustomItemHelper
{
  public class CustomItemHelper
  {
    private CustomItemPage _customItemPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    public CustomItemHelper(CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, CustomItemPage customItemPage)
    {
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemPage = customItemPage;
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
    }
  }
}
