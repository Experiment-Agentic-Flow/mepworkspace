using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace vnui_e2e.Pages.TakeoffManager
{
  public class NewTakeoffItemSidePanelPage : BasePageModel
  {
    public NewTakeoffItemSidePanelPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _bySidePanel = By.Id("sidePanel");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byCloseIcon = By.CssSelector("div[class='side-panel side-panel-right open'] div[class='header'] div button[id='closePanel']");
    private By _byCreateTakeoff = By.Id("submitButton");
    private By _byItemDescriptionTextInput = By.Id("txtItemDescription");
    private By _byItemTypeComboBox = By.Id("itemTypeSelect");
    private By _byItemTypeOptions = By.CssSelector("div[role='option']");

    #endregion // By Locators

    #region // Methods

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCloseIcon() => ActionsHelper.Click(_byCloseIcon);

    public void ClickCreateTakeoffButton() => ActionsHelper.Click(_byCreateTakeoff);

    public void ClickItemTypeComboBox() => ActionsHelper.Click(_byItemTypeComboBox);

    public void EnterTakeoffItemDescription(string description) => ActionsHelper.SendKeys(_byItemDescriptionTextInput, description);

    public bool IsSidePanelDisplayed() => ActionsHelper.IsElementDisplayed(_bySidePanel, Times.ONE_SECOND);

    public void SelectItemType(string typeName)
    {
      ClickItemTypeComboBox();
      ActionsHelper.ClickOnEqualText(_byItemTypeOptions, typeName);
    }

    #endregion // Methods
  }
}
