using hcui_e2e.Pages.WBS;

namespace hcui_e2e.Helpers.WBS
{
  public class WBSHelper
  {
    private WBSComboAndSliderPage _wbsComboAndSliderPage;
   
    public WBSHelper(WBSComboAndSliderPage wbsComboAndSliderPage)
    {
      _wbsComboAndSliderPage = wbsComboAndSliderPage;
    }
    public void SetWBSTag(string wbsTagName)
    {
     if (_wbsComboAndSliderPage.IsEmptyAddWbsTagDisplayed() == true)
      {
        _wbsComboAndSliderPage.ClickEmptyAddWbsTag();
        _wbsComboAndSliderPage.ClickAddWBSIcon();
        _wbsComboAndSliderPage.EnterWBSTagName(wbsTagName);
        _wbsComboAndSliderPage.CloseManageWbsPanel();
        _wbsComboAndSliderPage.WaitForWBSComboToBeVisible();
        SelectWbsTag(wbsTagName);
      }
      else
      {
        _wbsComboAndSliderPage.ClickWbsDropDownList();
        if (!_wbsComboAndSliderPage.IsTagToBeSetIsAlreadyAdded(wbsTagName))
        {
          _wbsComboAndSliderPage.ClickManageWbsButton();
          _wbsComboAndSliderPage.ClickAddWBSIcon();
          _wbsComboAndSliderPage.EnterWBSTagName(wbsTagName);
          _wbsComboAndSliderPage.CloseManageWbsPanel();
          _wbsComboAndSliderPage.WaitForWBSComboToBeVisible();
          SelectWbsTag(wbsTagName);
        }
        else
        {
          _wbsComboAndSliderPage.ClickWbsDropDownList();
          SelectWbsTag(wbsTagName);
        }
      }
    }
    public void SelectWbsTag(string wbsTag)
    {
      _wbsComboAndSliderPage.ClickWbsDropDownList();
      _wbsComboAndSliderPage.SelectWBSTagFromCombo(wbsTag);
    }
    
    public void addWBSTag(string wbsTagName)
    {
      if (_wbsComboAndSliderPage.IsEmptyAddWbsTagDisplayed() == true)
      {
        _wbsComboAndSliderPage.ClickEmptyAddWbsTag();
      }
      else
      {
        _wbsComboAndSliderPage.ClickWbsDropDownList();
        _wbsComboAndSliderPage.ClickManageWbsButton();
      }
      _wbsComboAndSliderPage.ClickAddWBSIcon();
      _wbsComboAndSliderPage.EnterWBSTagName(wbsTagName);
      _wbsComboAndSliderPage.CloseManageWbsPanel();
    }
    public void deleteWBSTag(string wbsTagName)
    {
      if (_wbsComboAndSliderPage.IsEmptyAddWbsTagDisplayed() == true)
      {
        _wbsComboAndSliderPage.ClickEmptyAddWbsTag();
      }
      else
      {
        _wbsComboAndSliderPage.ClickWbsDropDownList();
        _wbsComboAndSliderPage.ClickManageWbsButton();
      }
      _wbsComboAndSliderPage.SelectWBSTagRowInManageWbsSlider(wbsTagName);
      _wbsComboAndSliderPage.ClickDeleteWbsIcon();
      _wbsComboAndSliderPage.WaitForAddTagToCategoryTextVisible();
      _wbsComboAndSliderPage.CloseManageWbsPanel();
    }
  }
}
