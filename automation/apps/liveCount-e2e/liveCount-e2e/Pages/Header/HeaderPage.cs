using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Pages
{
  [Binding]

  public class HeaderPage : BasePageModel
    {
    private IWebElement UserProfileButton => WebDriver.FindElement(By.Id("userSettings"));
    private IWebElement signOutButton => WebDriver.FindElement(By.Id("signOut"));
    private IWebElement signOutPromptSignoutButton => WebDriver.FindElements(By.CssSelector(".dx-button-content")).Last();
    private IWebElement signOutPromptCancelButton => WebDriver.FindElements(By.CssSelector(".dx-button-content")).First();
    public HeaderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void ClickUserProfile()
    {
      ActionsHelper.Click(UserProfileButton);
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

