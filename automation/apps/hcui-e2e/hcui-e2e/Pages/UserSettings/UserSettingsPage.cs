using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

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
    #endregion

    
    #region Methods 
    public void ClickUserSettings() => ActionsHelper.Click(_byUserSettings);
    public void ClickSignOutButton() => ActionsHelper.Click(_bySignOutButton);
    public void ClickConfirmSignOutButton() => ActionsHelper.Click(_bySignOutPromptSignoutButton);
    public void ClickCancelSignOutButton() => ActionsHelper.Click(_bySignOutPromptCancelButton);
    #endregion
  }
}
