using System;
using System.Collections.Generic;
using System.Linq;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using analyticsPortal_e2e.Helper;
using MEP.automation.core;
using MEP.automation.core.Values;
using System.Threading;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;

namespace analyticsPortal_e2e.Pages
{
  class TidPage : BasePageModel
  {

    private WebDriverManager _webDriverManager;
    private const int WAIT_FOR_ELEMENT_TIMEOUT = 30;
    public TidPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    private By _byAcceptAllCookiesButton = By.Id("onetrust-accept-btn-handler");
    private By _bySigninNextButton = By.Id("enter_username_submit");
    private By _byNextButton = By.Name("username-submit");
    private By _bySignInButton = By.Name("password-submit");
    private By _byUserNameTextbox = By.Name("username");
    private By _byPasswordTextbox = By.Name("password");
    private By _byUserNameAutomation = By.CssSelector("div.visible-md.visible-lg input[name='username']");
    private By _byPasswordAutomation = By.CssSelector("div.visible-md.visible-lg input[name='password']");
    private By _bySubmitButtonAutomation = By.CssSelector("div.visible-md.visible-lg input[name='signInSubmitButton']");
    private By _byLicensePortalLogo = By.CssSelector("div.identity-placeholder-image");

    // Elements on the page
    private IWebElement usernameLabel => WebDriver.FindElement(By.CssSelector("label[for='username']"));
    private IWebElement usernameElementID => WebDriver.FindElement(By.Id("signInFormUsername"));
    private IWebElement passwordElementID => WebDriver.FindElement(By.Id("signInFormPassword"));

    // Methods to access elements on page
    public string TidUsernameText() => usernameLabel.Text.ToString();
    public void ClickAcceptCookie() => ActionsHelper.Click(_byAcceptAllCookiesButton);
    public void ClickNextButton() => ActionsHelper.Click(_byNextButton);                                  // Next button - for standard user-logins
    public void ClickSignInButton() => ActionsHelper.Click(_bySignInButton);
    public void EnterUserName(string usrName) => ActionsHelper.SendKeys(_byUserNameTextbox, usrName);     // Username field for standard user-logins
    public void EnterPassword(string pwd) => ActionsHelper.SendKeys(_byPasswordTextbox, pwd);             // Password field for standard user-logins

    public void EnterAutomationUser(string username) => ActionsHelper.SendKeys(_byUserNameAutomation, username);  // Username field for test-automation user-logins
    public void EnterAutomationPassword(string pwd) => ActionsHelper.SendKeys(_byPasswordAutomation, pwd);        // Password field for test-automation user-logins
    public void ClickAutomationSubmit() => ActionsHelper.Click(_bySubmitButtonAutomation);
    public bool CheckForLicensePortalLogo() => ActionsHelper.IsElementDisplayed(_byLicensePortalLogo);
    public bool LicensePortalLogoClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementIsVisible(_byLicensePortalLogo));
      return CheckForLicensePortalLogo();
    }


  }
}
