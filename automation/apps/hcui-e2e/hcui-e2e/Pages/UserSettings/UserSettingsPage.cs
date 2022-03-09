using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages
{
  [Binding]
  public class UserSettingsPage : BasePageModel
  {
    private IWebElement userSettings => WebDriver.FindElement(By.Id("userSettings"));
    private IWebElement signOutButton => WebDriver.FindElement(By.Id("signOut"));
    private IWebElement signOutPromptSignoutButton => WebDriver.FindElements(By.CssSelector(".dx-button-content")).Last();
    private IWebElement signOutPromptCancelButton => WebDriver.FindElements(By.CssSelector(".dx-button-content")).First();
    public UserSettingsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public void ClickUserSettings()
    {
      ActionsHelper.Click(userSettings);
    }
    public void ClickSignOutButton()
    {
      ActionsHelper.Click(signOutButton);
    }
    public void ClickConfirmSignOutButton()
    {
      ActionsHelper.Click(signOutPromptSignoutButton);
    }
    public void ClickCancelSignOutButton()
    {
      ActionsHelper.Click(signOutPromptCancelButton);
    }
  }
}
