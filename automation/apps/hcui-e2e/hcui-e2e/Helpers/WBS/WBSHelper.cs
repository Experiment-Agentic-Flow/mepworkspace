using hcui_e2e.Pages.WBS;
using MEP.automation.core.Pages;
using System;
using Xunit;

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

    public void AddWBSTag(string wbsTagName)
    {
      if (_wbsComboAndSliderPage.IsWbsComboBoxDisplayed())
      {
        DeleteAllWBSTags();
        _wbsComboAndSliderPage.WaitForWbsDropDownListToBeVisible();
        _wbsComboAndSliderPage.ClickWbsDropDownList();
        _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
        _wbsComboAndSliderPage.ClickManageWbsButton();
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
        _wbsComboAndSliderPage.WaitForWbsDropDownListToBeVisible();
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
          _wbsComboAndSliderPage.ClickWbsName(i);
          _wbsComboAndSliderPage.ClickDeleteWbsIcon();
          _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
          i--;
          numberOfWBSTagNames--;
        }
        catch
        {
          continue;
        }
      }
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

    public bool IsTagToBeSetIsAlreadyAdded(string tagName)
    {
      bool isDisplayed;
      try
      {
        _wbsComboAndSliderPage.WaitForWbsDropDownListToBeVisible();
        _wbsComboAndSliderPage.ClickWbsDropDownList();
        isDisplayed = _wbsComboAndSliderPage.IsWbsTagDisplayed(tagName);
      }
      catch (Exception)
      {
        return false;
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
          _wbsComboAndSliderPage.WaitForWbsDropDownListToBeVisible();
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
      _wbsComboAndSliderPage.WaitForWbsDropDownListToBeVisible();
      _wbsComboAndSliderPage.ClickWbsDropDownList();
      _wbsComboAndSliderPage.SelectWBSTagFromCombo(wbsTag);
    }

    public void SetWBSTag(string wbsTagName)
    {
      if (_wbsComboAndSliderPage.IsWbsComboBoxDisplayed())
      {
        if (IsTagToBeSetIsAlreadyAdded(wbsTagName))
        {
          _wbsComboAndSliderPage.SelectWBSTagFromCombo(wbsTagName);
        }
        else
        {
          _wbsComboAndSliderPage.ClickManageWbsButton();
          AddEnterAndSelectWbsTag(wbsTagName);
        }
      }
      else
      {
        _wbsComboAndSliderPage.ClickEmptyAddWbsTag();
        AddEnterAndSelectWbsTag(wbsTagName);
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
  }
}
