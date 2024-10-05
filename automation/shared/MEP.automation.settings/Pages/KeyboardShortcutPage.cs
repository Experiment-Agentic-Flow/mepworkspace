using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.settings.Pages
{
  public class KeyboardShortcutPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public KeyboardShortcutPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byCancelButton = By.CssSelector("[class=\"btn btn-secondary\"]");
    private By _byCanvasKeyboardShortcutList = By.CssSelector("[class=\"cfp-hotkeys\"]");
    private By _byCanvasKeyboardShortcutListCloseButton = By.CssSelector("[class=\"cfp-hotkeys-close\"] ");
    private By _byCanvasKeyboardShortcutListKeyText = By.CssSelector("[class=\"cfp-hotkeys-key\"]");
    private By _byKeyboardShortcutsDuplicateName = By.CssSelector("[class=\"input-error-message\"]");
    private By _byKeyboardShortCutsGrid = By.CssSelector("[class=\"keyboard-shortcuts-container\"]");
    private By _byKeyboardShortcutsTextField = By.CssSelector("[class=\"shortcuts form-control theme-input\"]");
    private By _byResetToDefaultsButton = By.CssSelector("[class=\"theme-button-ghost\"]");
    private By _bySaveButton = By.CssSelector("[class=\"btn btn-primary\"]");
    private By _bySettingsKeyboardShortcutsLink = By.CssSelector("[class=\"navigation-link\"]");

    #endregion By Locators

    #region Methods

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCanvasKeyboardShortcutListCloseButton() => ActionsHelper.Click(_byCanvasKeyboardShortcutListCloseButton);

    public void ClickKeyboardShortcutsLink() => ActionsHelper.Click(_bySettingsKeyboardShortcutsLink, 0);

    public void ClickKeyboardShortcutsTextField(int index) => ActionsHelper.DoubleClick(_byKeyboardShortcutsTextField, index: index);

    public void ClickResetToDefaultsButton() => ActionsHelper.Click(_byResetToDefaultsButton);

    public void ClickSaveButton() => ActionsHelper.Click(_bySaveButton);

    public int ReturnCountOfAllCanvasKeyboardShortcuts() => ActionsHelper.ReturnCount(_byCanvasKeyboardShortcutListKeyText);

    public int ReturnCountOfAllKeyboardShortcuts() => ActionsHelper.ReturnCount(_byKeyboardShortcutsTextField);

    public string ReturnTextCanvasKeyboardShortcutListKeyText(int index) => ActionsHelper.ReturnAttributeValue(_byCanvasKeyboardShortcutListKeyText, "innerHTML", index: index);

    public string ReturnTextKeyboardShortcutsDuplicateName() => ActionsHelper.ReturnText(_byKeyboardShortcutsDuplicateName);

    public string ReturnTextKeyboardShortcutsTextField(int index) => ActionsHelper.ReturnText(_byKeyboardShortcutsTextField, index: index);

    public void SendKeysKeyboardShortcutsTextField(string text, int index) => ActionsHelper.SendKeys(_byKeyboardShortcutsTextField, text, index: index);

    public void WaitForCanvasKeyboardShortcutsList() => WaitHelper.WaitUntilElementIsVisible(_byCanvasKeyboardShortcutList);

    public void WaitForKeyboardShortcutsGrid() => WaitHelper.WaitUntilElementIsVisible(_byKeyboardShortCutsGrid);

    #endregion Methods
  }
}
