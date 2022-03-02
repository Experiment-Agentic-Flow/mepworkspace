using TechTalk.SpecFlow;
using hcui_e2e.Pages;
using MEP.automation.core.Steps.Logon;

namespace hcui_e2e.Helper
  {
  [Binding]
  public class UserSettingsHelper
    {
    WebDriverContext _webDriverContext;
    public UserSettingsHelper(WebDriverContext webDriverContext)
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
