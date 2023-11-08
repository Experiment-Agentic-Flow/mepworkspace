using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Threading;

namespace hcui_e2e.Pages.UserSettings
{

  public class UserSettingsPage : BasePageModel
  {
    public UserSettingsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _bySignOutButton => By.Id("signOut");
    private By _bySignOutPromptCancelButton => By.CssSelector("[aria-label=\"Cancel\"]");
    private By _bySignOutPromptSignoutButton => By.CssSelector("div[aria - label = 'Sign Out'] div[class='dx-button-content']");
    private By _byUserSettings => By.Id("userSettings");
    private By _byUpdateMCAAToken => By.Id("mcaaTokenButton");
    private By _byAuthenticationCode => By.CssSelector("#mcaaAuthenticationFormItem #authenticationCodeTextBox .dx-texteditor-input");
    private By _byCancelMCAAToken => By.Id("buttonCancelMcaaAuthentication");
    private By _bySaveMCAAToken => By.Id("buttonSaveMcaaAuthentication");
    private By _byBackToEstimating => By.Id("backToEstimatingButton");
    #endregion


    #region Methods 
    public void ClickUserSettings() => ActionsHelper.Click(_byUserSettings);
    public void ClickUpdateMCAAToken() => ActionsHelper.Click(_byUpdateMCAAToken);
    public void EnterAuthenticationCode() => ActionsHelper.SendKeys(_byAuthenticationCode, "56A3D6EFC7D3D75F0C99E68688888888");
    public void ClickSaveMCAAToken() => ActionsHelper.Click(_bySaveMCAAToken);
    public void ClickCancelMCAAToken() => ActionsHelper.Click(_byCancelMCAAToken);
    public void ClickBackToEstimating() => ActionsHelper.Click(_byBackToEstimating);
    public void ClickSignOutButton() => ActionsHelper.Click(_bySignOutButton);
    public void ClickConfirmSignOutButton() => ActionsHelper.Click(_bySignOutPromptSignoutButton);
    public void ClickCancelSignOutButton() => ActionsHelper.Click(_bySignOutPromptCancelButton);
    #endregion
  }
}
