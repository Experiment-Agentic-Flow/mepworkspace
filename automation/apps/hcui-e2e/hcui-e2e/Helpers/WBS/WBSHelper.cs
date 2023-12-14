using hcui_e2e.Pages.WBS;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.WBS
{
  public class WBSHelper
  {
    private Spinners _spinner;
    private WBSComboAndSliderPage _wbsComboAndSliderPage;

    public WBSHelper(Spinners spinner, WBSComboAndSliderPage wbsComboAndSliderPage)
    {
      _spinner = spinner;
      _wbsComboAndSliderPage = wbsComboAndSliderPage;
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
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _wbsComboAndSliderPage.CloseManageWbsPanel();
    }

    public void deleteAllWBSTags()
    {
      _wbsComboAndSliderPage.ClickWbsDropDownList();
      _wbsComboAndSliderPage.ClickManageWbsButton();
      var count = _wbsComboAndSliderPage.ReturnCountOfWbsName();
      for (int i = count - 1; i >= 0; i--)
      {
        _wbsComboAndSliderPage.ClickWbsName(i);
        _wbsComboAndSliderPage.ClickDeleteWbsIcon();
        _spinner.WaitForWhiteBlueSpinnerToBeVisible();
        _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      }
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
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _wbsComboAndSliderPage.CloseManageWbsPanel();
    }

    public void SelectWbsTag(string wbsTag)
    {
      _wbsComboAndSliderPage.ClickWbsDropDownList();
      _wbsComboAndSliderPage.SelectWBSTagFromCombo(wbsTag);
    }

    public void SetWBSTag(string wbsTagName)
    {
      if (_wbsComboAndSliderPage.IsEmptyAddWbsTagDisplayed() == true)
      {
        _wbsComboAndSliderPage.ClickEmptyAddWbsTag();
        _wbsComboAndSliderPage.ClickAddWBSIcon();
        _wbsComboAndSliderPage.EnterWBSTagName(wbsTagName);
        _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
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
          _wbsComboAndSliderPage.SelectWBSTagFromCombo(wbsTagName);
        }
      }
    }
  }
}
