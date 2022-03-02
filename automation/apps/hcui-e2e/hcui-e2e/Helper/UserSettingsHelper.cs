using TechTalk.SpecFlow;
using hcui_e2e.Pages;
using MEP.automation.core;

namespace hcui_e2e.Helper
{
  [Binding]
  public class UserSettingsHelper
  {
    WebDriverManager _webDriverContext;
    public UserSettingsHelper(WebDriverManager webDriverContext)
    {
      _webDriverContext = webDriverContext;
    }

    public void ClickCancelInSignoutPrompt()
    {
      UserSettingsPage userSettingsPage = new UserSettingsPage(_webDriverContext);
      userSettingsPage.ClickCancelSignOutButton();
    }
    public void ClickSignOutInSignoutPrompt()
    {
      UserSettingsPage userSettingsPage = new UserSettingsPage(_webDriverContext);
      userSettingsPage.ClickSignOutButton();
      userSettingsPage.ClickConfirmSignOutButton();
    }
  }
}
