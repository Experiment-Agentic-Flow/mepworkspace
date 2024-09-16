using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.settings.Pages
{
  public class SymbolPointsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public SymbolPointsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byCanvasCreateCustomSymbol = By.Id("manage-symbol-points");
    private By _byCanvasModalCreateSymbolButton = By.Id("createSymbolButton");
    private By _byCanvasModalUndefinedNameText = By.ClassName("theme-input-error-message");
    private By _byCanvasSymbolPointNameField = By.Id("symbolName");
    private By _byConfirmPointDeletion = By.Id("modalSubmit");
    private By _byDefaultSymbolPointsTab = By.CssSelector("[class=\"nav-link\"]");
    private By _byDeleteSymbolPointButton = By.Id("deleteSymbolPointsButton");
    private By _byNoCompanySymbolsMessage = By.CssSelector("[class=\"mainCenteredMessage\"]");
    private By _bySettingsSymbolNameText = By.CssSelector("[data-test-field=\"name\"]");
    private By _bySettingsSymbolPointsLink = By.CssSelector("[class=\"navigation-link\"]");
    private By _bySettingsSymbolSelectAllCheckBox = By.CssSelector("[class=\"dx-checkbox-icon\"]");
    private By _bySymbolPointToggleEnabled = By.CssSelector("[aria-label=\"ON\"]");

    #endregion By Locators

    #region Methods

    public void ClickAnnotatonPropertiesCreateCustomSymbol() => ActionsHelper.Click(_byCanvasCreateCustomSymbol);

    public void ClickCanvasModalCreateSymbolButton() => ActionsHelper.Click(_byCanvasModalCreateSymbolButton);

    public void ClickCanvasSymbolPointNameField() => ActionsHelper.Click(_byCanvasSymbolPointNameField);

    public void ClickConfirmPointDeletion() => ActionsHelper.Click(_byConfirmPointDeletion);

    public void ClickDefaultSymbolPointsTab() => ActionsHelper.Click(_byDefaultSymbolPointsTab, 0);

    public void ClickDeleteSymbolPointButton() => ActionsHelper.Click(_byDeleteSymbolPointButton);

    public void ClickSettingsSymbolSelectAllCheckBox() => ActionsHelper.Click(_bySettingsSymbolSelectAllCheckBox);

    public void ClickSymbolPointsLink(int index) => ActionsHelper.Click(_bySettingsSymbolPointsLink, index: index);

    public bool IsCompanySymbolPointVisible() => ActionsHelper.IsElementVisible(_bySettingsSymbolNameText, 75000);

    public bool IsSymbolPointEnabled() => ActionsHelper.IsElementDisplayed(_bySymbolPointToggleEnabled);

    public string ReturnTextCanvasModalUndefinedNameText() => ActionsHelper.ReturnText(_byCanvasModalUndefinedNameText);

    public string ReturnTextNoCompanySymbolMessage() => ActionsHelper.ReturnText(_byNoCompanySymbolsMessage);

    public string ReturnTextSymbolName(int index) => ActionsHelper.ReturnText(_bySettingsSymbolNameText, index);

    public void SendKeysCreateSymbolPointNameField(string name)
    {
      ActionsHelper.Clear(_byCanvasSymbolPointNameField);
      ActionsHelper.SendKeys(_byCanvasSymbolPointNameField, name);
    }

    public void WaitForCreateSymbolPointNameField() => WaitHelper.WaitUntilElementIsVisible(_byCanvasSymbolPointNameField);

    public void WaitForNoCompanySymbolMessage() => WaitHelper.WaitUntilElementIsVisible(_byNoCompanySymbolsMessage);

    #endregion Methods
  }
}
