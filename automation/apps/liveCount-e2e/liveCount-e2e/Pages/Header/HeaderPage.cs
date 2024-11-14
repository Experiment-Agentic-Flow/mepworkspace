using MEP.automation.core.Helpers;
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

    #region By Locators

    private By _byGoBackLink => By.Id("goBack");
    private By _bySignOutButton = By.Id("signOut");
    private By _bySignOutPromptCancelButton = By.CssSelector("[aria-label='Cancel'] > .dx-button-content");
    private By _bySignOutPromptSignoutButton = By.CssSelector(".modal-blue-button");
    private By _byUserProfileButton = By.Id("userSettings");

    #endregion

    #region Methods

    public void ClickCancelSignOutButton() => ActionsHelper.Click(_bySignOutPromptCancelButton);
    public void ClickConfirmSignOutButton() => ActionsHelper.Click(_bySignOutPromptSignoutButton);
    public void ClickGoBackLink() => ActionsHelper.SafeClick(_byGoBackLink);
    public void ClickSignOutButton() => ActionsHelper.Click(_bySignOutButton);
    public void ClickUserProfile() => ActionsHelper.Click(_byUserProfileButton);

    #endregion
  }
}

