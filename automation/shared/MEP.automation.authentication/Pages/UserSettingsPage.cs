using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.authentication.Pages
{
  public class UserSettingsPage
  {
    public UserSettingsPage(IWebDriver webDriver)
    {
      Driver = webDriver;
    }

    private IWebDriver Driver { get; }
    
    private IWebElement userSettings => Driver.FindElement(By.Id("userSettings"));
    private IWebElement signOutButton => Driver.FindElement(By.Id("signOut"));
    private IReadOnlyCollection<IWebElement> signOutPromptSignoutButton => Driver.FindElements(By.CssSelector(".dx-button-content"));
    private IReadOnlyCollection<IWebElement> signOutPromptCancelButton => Driver.FindElements(By.CssSelector(".dx-button-content"));

    public void ClickUserSettings() => userSettings.Click();
    public void ClickSignOutButton() => signOutButton.Click();
    public void ClickSignOutPromptSignOutButton() => signOutPromptSignoutButton.Last().Click();
    public void ClickSignOutPromptCancelButton() => signOutPromptCancelButton.First().Click();
  }
}
