using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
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

    private By _byAddWbsIcon = By.CssSelector(".add-tag-button > i");
    private By _byEmptyAddWbsTag = By.CssSelector("#manageWbsEmpty > i");
    private By _byCloseManageWbsPanel = By.Id("closePanel");
    private By _byDeleteWbsIcon = By.Id("deleteButton");
    private By _byManageWbsButton = By.Id("manageWbsButton");
    private By _byNewWbsRowInputBox = By.XPath("//*[@id='mepGrid']/div/div[6]/div/div/div[1]/div/table/tbody/tr[last()-1]/td[2]/div/div/div[1]/input");
    private By _bySelectedTagChip => By.Id("chipText");
    private By _bySelectWbsComboBox = By.CssSelector(".dx-dropdowneditor-icon");
    private By _byWbsName = By.Id("manageExtendedWbsDisplaytemplate");

    #endregion By locators

    #region Methods

    public void ClickAddWBSIcon() => ActionsHelper.Click(_byAddWbsIcon, 0, Times.THREE_SECONDS);

    public void ClickDeleteWbsIcon() => ActionsHelper.Click(_byDeleteWbsIcon);

    public void ClickEmptyAddWbsTag() => ActionsHelper.Click(_byEmptyAddWbsTag, 0, Times.THREE_SECONDS);

    public void ClickManageWbsButton() => ActionsHelper.Click(_byManageWbsButton, 0, Times.THREE_SECONDS);

    public void ClickWbsDropDownList() => ActionsHelper.Click(_bySelectWbsComboBox, 0, Times.THREE_SECONDS);

    public void ClickWbsName(int index) => ActionsHelper.Click(_byWbsName, index);

    public void CloseManageWbsPanel()
    {
      try
      {
        ActionsHelper.Click(_byCloseManageWbsPanel, index: 1, Times.THREE_SECONDS);
      }
      catch (StaleElementReferenceException)
      {
        ActionsHelper.Click(_byCloseManageWbsPanel, index: 1, Times.THREE_SECONDS);
      }
    }

    public void EnterWBSTagName(string wbsTagName) => ActionsHelper.SendKeys(_byNewWbsRowInputBox, wbsTagName + Keys.Enter, 0, Times.THREE_SECONDS);

    public bool IsEmptyAddWbsTagDisplayed() => ActionsHelper.IsElementDisplayed(_byEmptyAddWbsTag, Times.THREE_SECONDS);

    public bool IsSelectedTagChipDisplayed(string tagName)
    {
      bool isDisplayed;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(_bySelectedTagChip);
      }
      catch (Exception)
      {
        return false;
      }
      return isDisplayed;
    }

    public bool IsTagToBeSetIsAlreadyAdded(string tagName)
    {
      try
      {
        WebDriver.FindElement(By.CssSelector("div[title='" + tagName + "']"));
        return true;
      }
      catch (NoSuchElementException e)
      {
        return false;
      }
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

    public int ReturnCountOfWbsName() => ActionsHelper.ReturnCount(_byWbsName);

    public void SelectWBSTagFromCombo(string wbsTagName)
    {
      By element = By.CssSelector("div[title=\"" + wbsTagName + "\"]");
      ActionsHelper.Click(element, 0, Times.THREE_SECONDS);
    }

    public void SelectWBSTagRowInManageWbsSlider(string wbsTagName) => ActionsHelper.ClickOnEqualText(_byWbsName, wbsTagName);

    public void WaitForWBSComboToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySelectWbsComboBox, Times.THREE_SECONDS);

    #endregion Methods
  }
}
