using MEP.automation.core.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;
using System.Threading.Tasks;

namespace MEP.automation.authentication.Pages
{
  public class LogonPage : PageBase
  {
    public LogonPage(WebDriverContext webDriverContext) : base(webDriverContext)
    {
    }

    // Elements on the page
    private IWebElement acceptAllCookiesButton => WebDriver.FindElement(By.Id("onetrust-accept-btn-handler"));
    private IWebElement nextButton => WebDriver.FindElement(By.Name("username-submit"));
    private IWebElement passwordTextbox => WebDriver.FindElement(By.Name("password"));
    private IWebElement signInButton => WebDriver.FindElement(By.Name("password-submit"));
    private IWebElement userNameTextbox => WebDriver.FindElement(By.Name("username"));
    private IWebElement signInFormUserNameTextBox => WebDriver.FindElement(By.Id("signInFormUsername"));
    private IWebElement signInFormPasswordTextBox => WebDriver.FindElement(By.Id("signInFormPassword"));
    private IWebElement signInFormSubmitButton => WebDriver.FindElement(By.Name("signInSubmitButton"));

    // Methods to access elements on page
    public void ClickAcceptCookie() => acceptAllCookiesButton.Click();
    public void ClickNextButton() => nextButton.Click();
    public void ClickSignInButton() => signInButton.Click();
    public void EnterPassword(string pwd) => passwordTextbox.SendKeys(pwd);
    public void EnterUserName(string usrName) => userNameTextbox.SendKeys(usrName);
    public void EnterSignInFormUserName(string usrName) => signInFormUserNameTextBox.SendKeys(usrName);
    public void EnterSignInFormPassword(string pwd) => signInFormPasswordTextBox.SendKeys(pwd);
    public void ClickSignInFormButton() => signInFormSubmitButton.Click();
  }
}
