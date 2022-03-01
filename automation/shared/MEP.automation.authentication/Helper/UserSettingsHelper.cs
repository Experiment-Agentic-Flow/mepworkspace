using MEP.automation.authentication.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading;

namespace MEP.automation.authentication.Helper
{
  public class UserSettingsHelper
  {
    public UserSettingsHelper(IWebDriver webDriver)
    {
      Driver = webDriver;
    }

    private IWebDriver Driver { get; }

    public void ClickCancelInSignoutPrompt()
    {
      UserSettingsPage userSettingsPage = new UserSettingsPage(Driver);
      userSettingsPage.ClickSignOutButton();
      Thread.Sleep(500);
      userSettingsPage.ClickSignOutPromptCancelButton();
    }
    public void ClickSignOutInSignoutPrompt()
    {
      UserSettingsPage userSettingsPage = new UserSettingsPage(Driver);
      userSettingsPage.ClickUserSettings();
      userSettingsPage.ClickSignOutButton();
      Thread.Sleep(500);
      userSettingsPage.ClickSignOutPromptSignOutButton();
    }
  }
}
