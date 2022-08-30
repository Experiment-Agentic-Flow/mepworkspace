using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.authentication.Pages
{
  public class LoginPage : BasePageModel
  {
    private IReadOnlyCollection<IWebElement> _userNameTextBox => WebDriver.FindElements(By.Id("signInFormUsername"));
    private IReadOnlyCollection<IWebElement> _passwordTextBox => WebDriver.FindElements(By.Id("signInFormPassword"));
    private IReadOnlyCollection<IWebElement> _submitButton => WebDriver.FindElements(By.Name("signInSubmitButton"));

    public LoginPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void EnterUserName(string userName) => ActionsHelper.SendKeys(_userNameTextBox.ElementAt(1), userName);
    public void EnterPassword(string password) => ActionsHelper.SendKeys(_passwordTextBox.ElementAt(1), password);
    public void ClickSignInButton() => ActionsHelper.Click(_submitButton.ElementAt(1));
  }
}
