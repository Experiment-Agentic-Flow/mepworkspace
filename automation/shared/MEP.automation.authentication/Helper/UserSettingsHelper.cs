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
      Driver.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      UserSettingsPage userSettingsPage = new UserSettingsPage(Driver);
      userSettingsPage.ClickSignOutButton();
      Thread.Sleep(500);
      userSettingsPage.ClickSignOutPromptCancelButton();
      Thread.Sleep(1000);
    }
    public void ClickSignOutInSignoutPrompt()
    {
      Driver.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      UserSettingsPage userSettingsPage = new UserSettingsPage(Driver);
      userSettingsPage.ClickSignOutButton();
      Thread.Sleep(500);
      userSettingsPage.ClickSignOutPromptSignOutButton();
      Thread.Sleep(3000);
    }
  }
}
