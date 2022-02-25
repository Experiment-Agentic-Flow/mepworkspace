using System;
using System.Threading;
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
      _webDriverContext.WebDriver.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      UserSettingsPage userSettingsPage = new UserSettingsPage(_webDriverContext);
      Thread.Sleep(1000);
      userSettingsPage.ClickCancelSignOutButton();
      Thread.Sleep(2000);
      }
    public void ClickSignOutInSignoutPrompt()
      {
      _webDriverContext.WebDriver.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      UserSettingsPage userSettingsPage = new UserSettingsPage(_webDriverContext);
      userSettingsPage.ClickSignOutButton();
      Thread.Sleep(1000);
      userSettingsPage.ClickConfirmSignOutButton();
      Thread.Sleep(2000);
      }
    }
  }
