using System;
using System.Collections.Generic;
using System.Linq;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using analyticsPortal_e2e.Helper;
using MEP.automation.core;
using MEP.automation.core.Values;
using System.Threading;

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

    // Elements on the page
    private By _bySigninNextButton = By.Id("enter_username_submit");
    private IWebElement usernameLabel => WebDriver.FindElement(By.CssSelector("label[for='username']"));
    private IWebElement acceptAllCookiesButton => WebDriver.FindElement(By.Id("onetrust-accept-btn-handler"));
    private IWebElement nextButton => WebDriver.FindElement(By.Name("username-submit"));
    private IWebElement passwordTextbox => WebDriver.FindElement(By.Name("password"));
    private IWebElement signInButton => WebDriver.FindElement(By.Name("password-submit"));
    private IWebElement userNameTextbox => WebDriver.FindElement(By.Name("username"));
    private IWebElement usernameElement => WebDriver.FindElement(By.CssSelector("div.visible-md.visible-lg input[name='username']"));
    private IWebElement usernameElementID => WebDriver.FindElement(By.Id("signInFormUsername"));
    private IWebElement passwordElement => WebDriver.FindElement(By.CssSelector("div.visible-md.visible-lg input[name='password']"));
    private IWebElement passwordElementID => WebDriver.FindElement(By.Id("signInFormPassword"));
    private IWebElement submitBtnElement => WebDriver.FindElement(By.CssSelector("div.visible-md.visible-lg input[name='signInSubmitButton']"));

    // Methods to access elements on page
    public string TidUsernameText() => usernameLabel.Text.ToString();
    public void ClickAcceptCookie() => ActionsHelper.Click(acceptAllCookiesButton);
    public void ClickNextButton() => ActionsHelper.Click(nextButton);                                  // Next button - for standard user-logins
    public void ClickSignInButton() => ActionsHelper.Click(signInButton);
    public void EnterUserName(string usrName) => ActionsHelper.SendKeys(userNameTextbox, usrName);     // Username field for standard user-logins
    public void EnterPassword(string pwd) => ActionsHelper.SendKeys(passwordTextbox, pwd);             // Password field for standard user-logins

    public void EnterAutomationUser(string username) => ActionsHelper.SendKeys(usernameElement, username);         // Username field for test-automation user-logins
    public void EnterAutomationPassword(string pwd) => ActionsHelper.SendKeys(passwordElement, pwd);               // Password field for test-automation user-logins
    public void ClickAutomationSubmit() => ActionsHelper.Click(submitBtnElement);

  }
}
