using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.WBS
{
  public class WBSComboAndSliderPage : BasePageModel
  {
    public WBSComboAndSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAddWbsIcon = By.CssSelector("button[id='Area'] i[class='ticons ticons-add_circle_outline']");
    private By _byChipText = By.Id("chipText");
    private By _byCloseManageWbsPanel = By.Id("closePanel");
    private By _byDeleteWbsIcon = By.Id("deleteButton");
    private By _byEmptyAddWbsTag = By.CssSelector(".ticons.ticons-add_circle_outline");
    private By _byManageWbsButton = By.Id("manageWbsButton");
    private By _byNewWbsRowInputBox = By.CssSelector("#manageExtendedWbsSlider .dx-texteditor-input");
    private By _bySelectComboBoxOnDupplicatePanel = By.CssSelector(".scroll-host > div > div:nth-of-type(1)");
    private By _bySelectWbsComboBox = By.CssSelector("[data-test-field='WorkBreakdown4']");
    private By _bySelectWbsAreaCombobox = By.CssSelector("[data-test-field='WorkBreakdown4']");
    private By _bySelectWbsPhaseCombobox = By.CssSelector("[data-test-field='WorkBreakdown3']");
    private By _byWbsDropDownOnDuplicatePanel = By.XPath("//mep-wbs-select//mep-wbs-tag-select[1]//span[@class='ng-arrow-wrapper']");
    private By _byWbsName = By.Id("manageExtendedWbsDisplaytemplate");
    public void ClickAddWBSIcon() => ActionsHelper.Click(_byAddWbsIcon);

    public void ClickDeleteWbsIcon() => ActionsHelper.Click(_byDeleteWbsIcon);

    public void ClickEmptyAddWbsTag() => ActionsHelper.Click(_byEmptyAddWbsTag);

    public void ClickManageWbsButton()
    {
      try
      {
        ActionsHelper.Click(_byManageWbsButton);
      }
      catch
      {
        ActionsHelper.Click(_byManageWbsButton);
      }
    }

    public void ClickTagNameFromComboBox(string wbsTagName) => ActionsHelper.ClickOnEqualText(By.CssSelector($"[data-test-field='{wbsTagName}']"), wbsTagName);

    public void ClickWbsDropDownList()
    {
      try
      {
        ActionsHelper.Click(_bySelectWbsComboBox);
      }
      catch
      {
        ActionsHelper.Click(_bySelectWbsComboBox);
      }
    }

    public void ClickWbsPhaseDropDownList()
    {
      try
      {
        ActionsHelper.Click(_bySelectWbsPhaseCombobox);
      }
      catch
      {
        ActionsHelper.Click(_bySelectWbsPhaseCombobox);
      }
    }

    public void ClickWbsDropDownListOnDuplicatePanel()
    {
      try
      {
        ActionsHelper.Click(_byWbsDropDownOnDuplicatePanel);
      }
      catch
      {
        ActionsHelper.Click(_byWbsDropDownOnDuplicatePanel);
      }
    }

    public void ClickWbsName(int index) => ActionsHelper.Click(_byWbsName, index);

    public void CloseManageWbsPanel()
    {
      try
      {
        ActionsHelper.Click(_byCloseManageWbsPanel, index: 1);
      }
      catch
      {
        ActionsHelper.Click(_byCloseManageWbsPanel, index: 1);
      }
    }

    public void EnterWBSTagName(string wbsTagName) => ActionsHelper.SendKeys(_byNewWbsRowInputBox, wbsTagName + Keys.Enter);

    public bool IsChipTextNotDisplayed() => ActionsHelper.IsElementDisplayed(_byChipText, Times.FIVE_SECONDS);

    public bool IsDeleteWbsIconDisabled() => ActionsHelper.IsElementEnabled(_byDeleteWbsIcon, Times.THREE_SECONDS);
    public bool IsDeleteWbsIconDisplayed() => ActionsHelper.IsElementDisplayed(_byDeleteWbsIcon);

    public bool IsEmptyAddWbsTagDisplayed() => ActionsHelper.IsElementDisplayed(_byEmptyAddWbsTag, Times.FIVE_SECONDS);

    public bool IsWbsComboBoxDisplayed() => ActionsHelper.IsElementDisplayed(_bySelectWbsComboBox, Times.FIVE_SECONDS);
    public bool IsWbsAreaComboBoxDisplayed() => ActionsHelper.IsElementDisplayed(_bySelectWbsAreaCombobox, Times.FIVE_SECONDS);
    public bool IsWbsPhaseComboBoxDisplayed() => ActionsHelper.IsElementDisplayed(_bySelectWbsPhaseCombobox, Times.FIVE_SECONDS);
    public bool IsWbsNameDisplayed() => ActionsHelper.IsElementDisplayed(_byWbsName, Times.THREE_SECONDS);

    public bool IsWbsNameEnabled() => ActionsHelper.IsElementEnabled(_byWbsName, Times.THREE_SECONDS);
    public bool IsWbsTagDisplayed(string tagName) => ActionsHelper.IsElementDisplayed(By.CssSelector("div[title='" + tagName + "']"));

    public int ReturnCountOfWbsName() => ActionsHelper.ReturnCount(_byWbsName);
    public string ReturnTagNameFromComboBox(string wbsTagName) => ActionsHelper.ReturnText(By.CssSelector("div[title=\"" + wbsTagName + "\"]"));

    public string ReturnTagNameFromSlider(string wbsTagName) => ActionsHelper.ReturnText(_byWbsName);

    public void SelectWBSTagFromCombo(string wbsTagName) => ActionsHelper.Click(By.CssSelector("div[title=\"" + wbsTagName + "\"]"));

    public void SelectWbsTagFromComboOnDuplicatePanel(string wbsTagName) => ActionsHelper.Click(_bySelectComboBoxOnDupplicatePanel);

    public void WaitForCloseManageWbsPanelToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCloseManageWbsPanel);

    public void WaitForWBSComboToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySelectWbsComboBox);

    public void WaitForWbsDropDownListDuplicatePanelToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byWbsDropDownOnDuplicatePanel);

    public void WaitForWbsDropDownListToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySelectWbsComboBox);
    public void WaitForWbsPhaseDropDownToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySelectWbsPhaseCombobox);
    #endregion By locators
  }
}
