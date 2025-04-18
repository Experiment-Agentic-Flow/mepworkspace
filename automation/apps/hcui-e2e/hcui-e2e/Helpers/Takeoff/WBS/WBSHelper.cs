using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.WBS;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using System;
using Xunit;

namespace hcui_e2e.Helpers.Takeoff.WBS
{
  public class WBSHelper
  {
    private Spinners _spinner;
    private WBSComboAndSliderPage _wbsComboAndSliderPage;
    private AuditTrailPage _auditTrailPage;

    public WBSHelper(AuditTrailPage auditTrailPage, Spinners spinner, WBSComboAndSliderPage wbsComboAndSliderPage)
    {
      _spinner = spinner;
      _wbsComboAndSliderPage = wbsComboAndSliderPage;
      _auditTrailPage = auditTrailPage;
    }

    public void AddWBSTag(string wbsTagName)
    {
      if (_wbsComboAndSliderPage.IsWbsComboBoxDisplayed())
      {
        DeleteAllWBSTags();
        _wbsComboAndSliderPage.ClickEmptyAddWbsTag();
      }
      else
      {
        _wbsComboAndSliderPage.ClickEmptyAddWbsTag();
      }
      _wbsComboAndSliderPage.ClickAddWBSIcon();
      _wbsComboAndSliderPage.EnterWBSTagName(wbsTagName);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _wbsComboAndSliderPage.WaitForCloseManageWbsPanelToBeVisible();
      _wbsComboAndSliderPage.CloseManageWbsPanel();
    }

    public void DeleteAllWBSTags()
    {
      if (_wbsComboAndSliderPage.IsWbsComboBoxDisplayed())
      {
        _wbsComboAndSliderPage.WaitForWbsAreaDropDownListToBeVisible();
        _wbsComboAndSliderPage.ClickWbsDropDownList();
        _wbsComboAndSliderPage.ClickManageWbsButton();
        DeleteAllWBSTagsFromSlider();
      }
    }

    public void DeleteAllWBSTagsFromSlider()
    {
      var numberOfWBSTagNames = _wbsComboAndSliderPage.ReturnCountOfWbsName();

      for (int i = 0; i < numberOfWBSTagNames; i++)
      {
        try
        {
          _wbsComboAndSliderPage.IsWbsNameEnabled();
          _wbsComboAndSliderPage.IsWbsNameDisplayed();
          _wbsComboAndSliderPage.ClickWbsName(i);
          _wbsComboAndSliderPage.ClickDeleteWbsIcon();
          _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
          _wbsComboAndSliderPage.IsDeleteWbsIconDisabled();
          i--;
          numberOfWBSTagNames--;
        }
        catch
        {
          continue;
        }
      }
      _wbsComboAndSliderPage.WaitForCloseManageWbsPanelToBeVisible();
      _wbsComboAndSliderPage.CloseManageWbsPanel();
    }

    public bool IsNoWBSTagDisplayedInCombo()
    {
      bool isDisplayed = false;
      try
      {
        if (_wbsComboAndSliderPage.IsEmptyAddWbsTagDisplayed())
        {
          isDisplayed = true;
        }
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public bool IsWBSTagDisplayedInCombo(string tagName)
    {
      bool isDisplayed = false;
      try
      {
        if (_wbsComboAndSliderPage.IsWbsComboBoxDisplayed())
        {
          _wbsComboAndSliderPage.WaitForWbsAreaDropDownListToBeVisible();
          _wbsComboAndSliderPage.ClickWbsDropDownList();
          Assert.Equal(tagName, _wbsComboAndSliderPage.ReturnTagNameFromComboBox(tagName));
          isDisplayed = true;
        }
        else
        {
          isDisplayed = false;
        }
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public bool IsWBSTagDisplayedInManageWBSSlider(string tagName)
    {
      bool isDisplayed = false;
      try
      {
        if (_wbsComboAndSliderPage.IsWbsComboBoxDisplayed())
        {
          _wbsComboAndSliderPage.ClickManageWbsButton();
          Assert.Equal(tagName, _wbsComboAndSliderPage.ReturnTagNameFromSlider(tagName));
          _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
          _wbsComboAndSliderPage.WaitForCloseManageWbsPanelToBeVisible();
          _wbsComboAndSliderPage.CloseManageWbsPanel();
          isDisplayed = true;
        }
      }
      catch
      {
        return false;
      }
      return isDisplayed;
    }

    public void SelectWbsTag(string wbsTag)
    {
      _wbsComboAndSliderPage.WaitForWbsAreaDropDownListToBeVisible();
      _wbsComboAndSliderPage.ClickWbsDropDownList();
      _wbsComboAndSliderPage.SelectWBSTagFromCombo(wbsTag);
    }

    public void SelectWbsTagOnDuplicatePanel(string wbsTag)
    {
      _wbsComboAndSliderPage.WaitForWbsDropDownListDuplicatePanelToBeVisible();
      _wbsComboAndSliderPage.ClickWbsDropDownListOnDuplicatePanel();
      _wbsComboAndSliderPage.SelectWbsTagFromComboOnDuplicatePanel(wbsTag);
    }

    public void SetWBSTag(string wbsTagName, EstimateLineItemData wbsType = null)
    {
      if (wbsType == null || (string.IsNullOrEmpty(wbsType.Area) && string.IsNullOrEmpty(wbsType.Phase)))
      {
        _auditTrailPage.EnterNameForNewWbsTag(wbsTagName);
        return;
      }

      if (!string.IsNullOrEmpty(wbsType.Area))
      {
        if (_wbsComboAndSliderPage.IsWbsComboBoxDisplayed())
        {
          TrySelectWbsAreaTagFromCombo(wbsTagName);
        }
        else
        {
          _auditTrailPage.EnterNameForNewWbsTag(wbsTagName);
        }
      }
      else if (!string.IsNullOrEmpty(wbsType.Phase))
      {
        if (_wbsComboAndSliderPage.IsWbsPhaseComboBoxDisplayed())
        {
          TrySelectWbsPhaseTagFromCombo(wbsTagName);
        }
        else
        {
          _auditTrailPage.EnterNameForNewWbsTag(wbsTagName);
        }
      }
    }

    public bool TrySelectWbsAreaTagFromCombo(string tagName)
    {
      try
      {
        _wbsComboAndSliderPage.WaitForWbsAreaDropDownListToBeVisible();
        _wbsComboAndSliderPage.ClickWbsDropDownList();
        _wbsComboAndSliderPage.ClickTagNameFromComboBox(tagName);
        return true;
      }
      catch (Exception)
      {
        SetWbsTagFromManageButton(tagName);
        return false;
      }
    }

    public bool TrySelectWbsPhaseTagFromCombo(string tagName)
    {
      try
      {
        _wbsComboAndSliderPage.WaitForWbsPhaseDropDownToBeVisible();
        _wbsComboAndSliderPage.ClickWbsPhaseDropDownList();
        _wbsComboAndSliderPage.ClickTagNameFromComboBox(tagName);
        return true;
      }
      catch (Exception)
      {
        SetWbsTagFromManageButton(tagName);
        return false;
      }
    }

    private void AddEnterAndSelectWbsTag(string wbsTagName)
    {
      _wbsComboAndSliderPage.ClickAddWBSIcon();
      _wbsComboAndSliderPage.EnterWBSTagName(wbsTagName);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _wbsComboAndSliderPage.WaitForCloseManageWbsPanelToBeVisible();
      _wbsComboAndSliderPage.CloseManageWbsPanel();
      _wbsComboAndSliderPage.WaitForWBSComboToBeVisible();
      SelectWbsTag(wbsTagName);
    }

    private void SetWbsTagFromManageButton(string wbsTagName)
    {
      _wbsComboAndSliderPage.ClickManageWbsButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      AddEnterAndSelectWbsTag(wbsTagName);
    }
  }
}
