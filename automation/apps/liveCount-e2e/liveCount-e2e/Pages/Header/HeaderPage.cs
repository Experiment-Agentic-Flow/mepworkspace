using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Pages.Header
{
  [Binding]

  public class HeaderPage : BasePageModel
    {
    public HeaderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    //Elements
    private IWebElement UserProfileButton => WebDriver.FindElement(By.Id("userSettings"));
    private IWebElement signOutButton => WebDriver.FindElement(By.Id("signOut"));
    private IWebElement signOutPromptSignoutButton => WebDriver.FindElements(By.CssSelector(".dx-button-text")).Last();
    //private IWebElement signOutPromptCancelButton => WebDriver.FindElement(By.CssSelector(".modal-blue-button .dx-button-text"));
    private IWebElement signOutPromptCancelButton => WebDriver.FindElement(By.CssSelector("[aria-label='Cancel'] > .dx-button-content"));

    //Methods
    public void ClickUserProfile() => ActionsHelper.Click(UserProfileButton);
    public void ClickSignOutButton() => ActionsHelper.Click(signOutButton);
    public void ClickConfirmSignOutButton() => ActionsHelper.Click(signOutPromptSignoutButton);
    public void ClickCancelSignOutButton() => ActionsHelper.Click(signOutPromptCancelButton);

  }
}

