using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helper.CustomItemHelper
{
  public class CustomItemHelper
  {
    private CustomItemPage _customItemPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private ActionsHelper _actionsHelper;
    private AuditTrailPage _auditTrailPage;
    public CustomItemHelper(CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, CustomItemPage customItemPage, ActionsHelper actionsHelper, AuditTrailPage auditTrailPage)
    {
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemPage = customItemPage;
      _actionsHelper = actionsHelper;
      _auditTrailPage = auditTrailPage;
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
  }
}
