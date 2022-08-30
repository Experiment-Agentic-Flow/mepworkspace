using TechTalk.SpecFlow;
using MEP.automation.core;
using hcui_e2e.Pages.UserSettings;

namespace hcui_e2e.Helpers
{
  [Binding]
  public class UserSettingsHelper
  {
    WebDriverManager _webDriverManager;
    public UserSettingsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }
    public void ClickCancelInSignoutPrompt()
    {
      UserSettingsPage userSettingsPage = new UserSettingsPage(_webDriverManager);
      userSettingsPage.ClickCancelSignOutButton();
    }
    public void ClickSignOutInSignoutPrompt()
    {
      UserSettingsPage userSettingsPage = new UserSettingsPage(_webDriverManager);
      userSettingsPage.ClickSignOutButton();
      userSettingsPage.ClickConfirmSignOutButton();
    }
  }
}
