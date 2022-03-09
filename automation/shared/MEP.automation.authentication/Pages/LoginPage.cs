using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.authentication.Pages
{
  public class LoginPage : BasePageModel
  {
    private IWebElement _userNameTextBox => WebDriver.FindElement(By.Id("signInFormUsername"));
    private IWebElement _passwordTextBox => WebDriver.FindElement(By.Id("signInFormPassword"));
    private IWebElement _submitButton => WebDriver.FindElement(By.Name("signInSubmitButton"));
    public LoginPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public void EnterUserName(string userName)
    {
       ActionsHelper.SendKeys(_userNameTextBox, userName);
    }
    public void EnterPassword(string password)
    {
      ActionsHelper.SendKeys(_passwordTextBox, password);
    }
    public void ClickSignInButton()
    {
      ActionsHelper.Click(_submitButton);
    }
  }
}
