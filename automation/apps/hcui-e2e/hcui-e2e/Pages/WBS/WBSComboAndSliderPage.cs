using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;

namespace hcui_e2e.Pages.WBS
{
  public class WBSComboAndSliderPage : BasePageModel
  {
    public WBSComboAndSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    #region By locators
    private By _byEmptyAddWbsTag = By.CssSelector("#manageWbsEmpty > i");
    private By _bySelectWbsComboBox = By.CssSelector(".dx-dropdowneditor-icon");
    private By _byManageWbsButton = By.Id("manageWbsButton");
    private By _byAddWbsIcon = By.CssSelector(".add-tag-button > i");
    private By _byDeleteWbsIcon = By.Id("deleteButton");
    private By _byCloseManageWbsPanel = By.Id("closePanel");
    private By _byWbsTagRow = By.XPath("//*[@id='manageExtendedWbsDisplaytemplate']/div/span[text()=' Please add a tag to this category ']");
    private By _byAddTagToCategoryTextbox => By.XPath("//div[@id='manageExtendedWbsDisplaytemplate'and@data-test-field='nodeName']//span[contains(text(), 'Please add a tag to this category')]");
    private By _bySelectedTagChip => By.Id("chipText");
    #endregion

    #region IWebElements
    private IWebElement emptyAddWbsTag => WebDriver.FindElement(_byEmptyAddWbsTag);
    private IWebElement _newWbsRowInputBox => WebDriver.FindElement(By.XPath("//*[@id='mepGrid']/div/div[6]/div/div/div[1]/div/table/tbody/tr[last()-1]/td[2]/div/div/div[1]/input"));
    private IWebElement _selectedTagChip => WebDriver.FindElement(_bySelectedTagChip);
    #endregion

    #region Methods
    public void ClickEmptyAddWbsTag() => ActionsHelper.Click(_byEmptyAddWbsTag);
    public void ClickWbsDropDownList() => ActionsHelper.Click(_bySelectWbsComboBox);
    public void ClickManageWbsButton() => ActionsHelper.Click(_byManageWbsButton);
    public void ClickAddWBSIcon() => ActionsHelper.Click(_byAddWbsIcon);
    public void ClickDeleteWbsIcon() => ActionsHelper.Click(_byDeleteWbsIcon);
    public void CloseManageWbsPanel() => ActionsHelper.Click(_byCloseManageWbsPanel, index: 1);
    public void WaitForWBSComboToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySelectWbsComboBox);
    public void WaitForAddTagToCategoryTextVisible() => WaitHelper.WaitUntilElementIsVisible(_byAddTagToCategoryTextbox);
    public void ClickWBSTagRow() => ActionsHelper.Click(_byWbsTagRow);
    public void EnterWBSTagName(string wbsTagName) => _newWbsRowInputBox.SendKeys(wbsTagName + Keys.Enter);
    public bool IsEmptyAddWbsTagDisplayed()
    {
      bool isDisplayed;
      try
      {
        isDisplayed = emptyAddWbsTag.Displayed;
      }
      catch (Exception)
      {
        return false;
      }
      return isDisplayed;
    }
    public void SelectWBSTagFromCombo(string wbsTagName)
    {
      By element = By.CssSelector("div[title=" + wbsTagName + "]");
      ActionsHelper.Click(element);
    }
    public void SelectWBSTagRowInManageWbsSlider(string wbsTagName)
    {
      By element = By.XPath("//div[@id='manageExtendedWbsDisplaytemplate'and@data-test-field='nodeName']//span[contains(text(), '" + wbsTagName + "')]");
      ActionsHelper.Click(element);
    }
    public bool IsTagToBeSetIsAlreadyAdded(string tagName)
    {
      bool isDisplayed;
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + tagName + "']"));
      try
      {
        isDisplayed = element.Displayed;
      }
      catch (Exception)
      {
        return false;
      }
      return isDisplayed;
    }

    public bool IsWBSTagDisplayedInCombo(string tagName)
    {
      bool isDisplayed;
      try
      {
        if (IsEmptyAddWbsTagDisplayed() == true)
        {
          isDisplayed = false;
        }
        else
        {
          ClickWbsDropDownList();
          isDisplayed = ActionsHelper.IsElementDisplayed(By.CssSelector("div[title='" + tagName + "']"));
          ClickWbsDropDownList();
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
      bool isDisplayed;
      try
      {
        if (IsEmptyAddWbsTagDisplayed() == true)
        {
          isDisplayed = false;
        }
        else
        {
          ClickWbsDropDownList();
          ClickManageWbsButton();
          By _ByTagName = By.XPath("//div[@id='manageExtendedWbsDisplaytemplate'and@data-test-field='nodeName']//span[contains(text(), '" + tagName + "')]");
          isDisplayed = ActionsHelper.IsElementDisplayed(_ByTagName);
          CloseManageWbsPanel();
        }
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }
    public bool IsSelectedTagChipDisplayed(string tagName)
    {
      bool isDisplayed;
      try
      {
        isDisplayed = _selectedTagChip.Displayed;
      }
      catch (Exception)
      {
        return false;
      }
      return isDisplayed;
    }
    #endregion
  }
}
