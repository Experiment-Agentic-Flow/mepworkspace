using MEP.automation.core.Helper;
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
    private WebDriverContext _webDriverContext;
    public UserSettingsPage(WebDriverContext webDriverContext) : base(webDriverContext)
      {
      _webDriverContext = webDriverContext;
      }
    //Elements
    private IWebElement userSettings => WebDriver.FindElement(By.Id("userSettings"));
    private IWebElement signOutButton => WebDriver.FindElement(By.Id("signOut"));
    private IReadOnlyCollection<IWebElement> signOutPromptSignoutButton => WebDriver.FindElements(By.CssSelector(".dx-button-content"));
    private IReadOnlyCollection<IWebElement> signOutPromptCancelButton => WebDriver.FindElements(By.CssSelector(".dx-button-content"));

    //Methods
    public void ClickUserSettings()
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      actionsHelper.Click(userSettings);
      }
    public void ClickSignOutButton()
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      actionsHelper.Click(signOutButton);
      }
    public void ClickConfirmSignOutButton()
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      actionsHelper.Click(signOutPromptSignoutButton.Last());
      }
    public void ClickCancelSignOutButton()
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      actionsHelper.Click(signOutPromptCancelButton.First());
      }
    }
  }
