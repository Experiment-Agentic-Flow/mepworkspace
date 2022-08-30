using hcui_e2e.Pages.CustomItem;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Helper
{
  public class WBSHelper
  {
    private ManageWBSSliderPage _manageWBSSliderPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private ActionsHelper _actionsHelper;
    public WBSHelper(ManageWBSSliderPage manageWBSSliderPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, ActionsHelper actionsHelper)
    {
      _manageWBSSliderPage = manageWBSSliderPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _actionsHelper = actionsHelper;
    }
    public void SetWBSTag(string wbsTagName)
    {
      if (_createAndTakeoffItemSliderPage.IsAddWBSIconDisplayed() == true)
      {
        _createAndTakeoffItemSliderPage.ClickAddWBSIcon();
        _manageWBSSliderPage.ClickAddWBSIcon();
        _manageWBSSliderPage.EnterWBSTagName(wbsTagName + Keys.Enter);
        _manageWBSSliderPage.CloseManageWBSPanel();
      }
      else
      {
        _createAndTakeoffItemSliderPage.ClickWbsDropDownList();
        if (!_createAndTakeoffItemSliderPage.IsWBSTagAlreadyAdded())
        {
          _createAndTakeoffItemSliderPage.ClickManageWbsButton();
          _manageWBSSliderPage.ClickAddWBSIcon();
          _manageWBSSliderPage.EnterWBSTagName(wbsTagName + Keys.Enter);
          _manageWBSSliderPage.CloseManageWBSPanel();
        }
        else
        {
          this.SelectWBSTag(wbsTagName);
        }
      }
    }
    public void SelectWBSTag(string wbsTag)
    {
      _createAndTakeoffItemSliderPage.ClickWbsDropDownList();
      _actionsHelper.Click(_createAndTakeoffItemSliderPage.GetWBSTagRow(wbsTag), Times.MINUTE);
    }
  }
}
