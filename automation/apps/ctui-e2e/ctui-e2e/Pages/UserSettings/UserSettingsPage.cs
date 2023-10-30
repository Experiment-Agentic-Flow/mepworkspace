using MEP.automation.core;
using OpenQA.Selenium;
using System.Linq;

namespace ctui_e2e.Pages.UserSettings
{
  public class UserSettingsPage : BasePageModel
  {
    private By _byUserSettings = By.Id("userSettings");
    private By _bySignOutButton = By.Id("signOut");
    private By _bySignOutPromptSignoutButton = (By.CssSelector(".dx-button-content"));

    private IWebElement signOutPromptSignoutButton => WebDriver.FindElements(By.CssSelector(".dx-button-content")).Last();
    private IWebElement signOutPromptCancelButton => WebDriver.FindElement(By.CssSelector("[aria-label=\"Cancel\"]"));
    public UserSettingsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public void ClickUserSettings() => ActionsHelper.Click(_byUserSettings);
    public void ClickSignOutButton() => ActionsHelper.Click(_bySignOutButton);
    public void ClickConfirmSignOutButton() =>
      ActionsHelper.Click(_bySignOutPromptSignoutButton);
    public void ClickCancelSignOutButton() => ActionsHelper.Click(signOutPromptCancelButton);
  }
}
