using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.WBS
{
  public class WBSComboAndSliderPage : BasePageModel
  {
    public WBSComboAndSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAddWbsIcon = By.CssSelector(".add-tag-button > i");
    private By _byCloseManageWbsPanel = By.Id("closePanel");
    private By _byDeleteWbsIcon = By.Id("deleteButton");
    private By _byEmptyAddWbsTag = By.CssSelector("#manageWbsEmpty > i");
    private By _byManageWbsButton = By.Id("manageWbsButton");
    private By _byNewWbsRowInputBox = By.CssSelector("#manageExtendedWbsSlider .dx-texteditor-input");
    private By _bySelectWbsComboBox = By.CssSelector(".dx-dropdowneditor-icon");
    private By _byTagNameFromComboBox = By.CssSelector("#wbsExtendedGrid  [data-test-field = 'nodeName']");
    private By _byTagNameFromSlider = By.CssSelector("#manageExtendedWbsGrid [data-test-field = 'nodeName']");
    private By _byWbsName = By.Id("manageExtendedWbsDisplaytemplate");

    public void ClickAddWBSIcon() => ActionsHelper.Click(_byAddWbsIcon);

    public void ClickDeleteWbsIcon() => ActionsHelper.Click(_byDeleteWbsIcon);

    public void ClickEmptyAddWbsTag() => ActionsHelper.Click(_byEmptyAddWbsTag);

    public void ClickManageWbsButton() => ActionsHelper.Click(_byManageWbsButton);

    public void ClickTagNameFromSlider() => ActionsHelper.Click(_byTagNameFromSlider);

    public void ClickWbsDropDownList() => ActionsHelper.Click(_bySelectWbsComboBox);

    public void ClickWbsName(int index) => ActionsHelper.Click(_byWbsName, index);

    public void CloseManageWbsPanel()
    {
      try
      {
        ActionsHelper.Click(_byCloseManageWbsPanel, index: 1);
      }
      catch (StaleElementReferenceException)
      {
        ActionsHelper.Click(_byCloseManageWbsPanel, index: 1);
      }
    }

    public void EnterWBSTagName(string wbsTagName) => ActionsHelper.SendKeys(_byNewWbsRowInputBox, wbsTagName + Keys.Enter);

    public bool IsDeleteWbsIconDisplayed() => ActionsHelper.IsElementDisplayed(_byDeleteWbsIcon);

    public bool IsEmptyAddWbsTagDisplayed() => ActionsHelper.IsElementDisplayed(_byEmptyAddWbsTag);

    public bool IsWbsComboBoxDisplayed() => ActionsHelper.IsElementDisplayed(_bySelectWbsComboBox);

    public bool IsWbsTagDisplayed(string tagName) => ActionsHelper.IsElementDisplayed(By.CssSelector("div[title='" + tagName + "']"));

    public int ReturnCountOfWbsName() => ActionsHelper.ReturnCount(_byWbsName);

    public string ReturnTagNameFromComboBox() => ActionsHelper.ReturnText(_byTagNameFromComboBox);

    public string ReturnTagNameFromSlider() => ActionsHelper.ReturnText(_byTagNameFromSlider);

    public void SelectWBSTagFromCombo(string wbsTagName) => ActionsHelper.Click(By.CssSelector("div[title=\"" + wbsTagName + "\"]"));

    public void SelectWBSTagRowInManageWbsSlider(string wbsTagName) => ActionsHelper.ClickOnEqualText(_byWbsName, wbsTagName);

    public void WaitForWBSComboToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySelectWbsComboBox);

    #endregion By locators
  }
}
