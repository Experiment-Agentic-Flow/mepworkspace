using MEP.automation.core;
using OpenQA.Selenium;

namespace vnui_e2e.Pages.TakeoffManager
{
  public class NewTakeoffItemSidePanelPage : BasePageModel
  {
    public NewTakeoffItemSidePanelPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byCancelTakeoff = By.Id("cancelButton");
    private By _byCloseIcon = By.CssSelector("div[class='side-panel side-panel-right open'] div[class='header'] div button[id='closePanel']");
    private By _byCreateTakeoff = By.Id("submitButton");
    private By _byItemDescriptionTextInput = By.Id("txtItemDescription");
    private By _byItemTypeComboBox = By.Id("itemTypeSelect");
    private By _byItemTypeOptions = By.CssSelector("div[role='option']");
    private By _bySidePanel = By.Id("sidePanel");

    private IWebElement _sidePanel => WebDriver.FindElement(_bySidePanel);

    #endregion // By Locators

    #region // Methods

    public void ClickCancelTakeoffButton() => ActionsHelper.Click(_byCancelTakeoff);

    public void ClickCloseIcon() => ActionsHelper.Click(_byCloseIcon);

    public void ClickCreateTakeoffButton() => ActionsHelper.Click(_byCreateTakeoff);

    public void ClickItemTypeComboBox() => ActionsHelper.Click(_byItemTypeComboBox);

    public void EnterTakeoffItemDescription(string description) => ActionsHelper.SendKeys(_byItemDescriptionTextInput, description);
    public bool isSidePanelDisplayed() => _sidePanel.Displayed;

    public void SelectItemType(string typeName)
    {
      ClickItemTypeComboBox();
      ActionsHelper.ClickOnEqualText(_byItemTypeOptions, typeName);
    }
    #endregion // Methods
  }
}
