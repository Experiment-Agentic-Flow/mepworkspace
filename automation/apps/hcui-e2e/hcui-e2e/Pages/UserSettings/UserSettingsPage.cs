using MEP.automation.core.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages
  {
  [Binding]
  public class UserSettingsPage : PageBase
    {
    public UserSettingsPage(WebDriverContext driver) : base(driver)
      {
      }
    private IWebElement userSettings => WebDriver.FindElement(By.Id("userSettings"));
    private IWebElement signOutButton => WebDriver.FindElement(By.Id("signOut"));
    private IReadOnlyCollection<IWebElement> signOutPromptSignoutButton => WebDriver.FindElements(By.CssSelector(".dx-button-content"));
    private IReadOnlyCollection<IWebElement> signOutPromptCancelButton => WebDriver.FindElements(By.CssSelector(".dx-button-content"));

    public void ClickUserSettings() => userSettings.Click();
    public void ClickSignOutButton() => signOutButton.Click();
    public void ClickConfirmSignOutButton() => signOutPromptSignoutButton.Last().Click();
    public void ClickCancelSignOutButton() => signOutPromptCancelButton.First().Click();
    }
  }
