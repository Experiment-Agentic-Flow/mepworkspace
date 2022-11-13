using hcui_e2e.Pages.CustomItem;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Threading;
using Xunit.Sdk;

namespace hcui_e2e.Helpers
{
  public class WBSHelper
  {
    private ManageWBSSliderPage _manageWBSSliderPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private ActionsHelper _actionsHelper;
    private WaitHelper _waitHelper;
    public WBSHelper(ManageWBSSliderPage manageWBSSliderPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, ActionsHelper actionsHelper,WaitHelper waitHelper)
    {
      _manageWBSSliderPage = manageWBSSliderPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _actionsHelper = actionsHelper;
      _waitHelper = waitHelper;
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
          SelectWBSTag(wbsTagName);
        }
      }
    }
    public void SelectWBSTag(string wbsTag)
    {
      _createAndTakeoffItemSliderPage.ClickWbsDropDownList();
      _actionsHelper.Click(_createAndTakeoffItemSliderPage.GetWBSTagRow(wbsTag));
    }
    public void addWBSTag(string wbsTagName)
    {
      if (_createAndTakeoffItemSliderPage.IsAddWBSIconDisplayed() == true)
      {
        _createAndTakeoffItemSliderPage.ClickAddWBSIcon();
      }
      else
      {
        _createAndTakeoffItemSliderPage.ClickWbsDropDownList();
        _createAndTakeoffItemSliderPage.ClickManageWbsButton();
      }
      _manageWBSSliderPage.ClickAddWBSIcon();
      _manageWBSSliderPage.EnterWBSTagName(wbsTagName);
      _manageWBSSliderPage.CloseManageWBSPanel();
    }
    public void deleteWBSTag(string wbsTagName)
    {
      if (_createAndTakeoffItemSliderPage.IsAddWBSIconDisplayed() == true)
      {
        _createAndTakeoffItemSliderPage.ClickAddWBSIcon();
      }
      else
      {
        _createAndTakeoffItemSliderPage.ClickWbsDropDownList();
        _createAndTakeoffItemSliderPage.ClickManageWbsButton();
      }
      _manageWBSSliderPage.SelectWBSTag(wbsTagName);
      _manageWBSSliderPage.ClickDeleteIcon();
      _manageWBSSliderPage.WaitForAddTagToCategoryTextVisible();
      _manageWBSSliderPage.CloseManageWBSPanel();
    }
  }
}
