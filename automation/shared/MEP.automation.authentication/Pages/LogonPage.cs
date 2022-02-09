using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.authentication.Pages
{
    public class LogonPage
    {
    public LogonPage(IWebDriver webDriver)
    {
      Driver = webDriver;
    }

    private IWebDriver Driver { get; }

    // Elements on the page
    private IWebElement acceptAllCookiesButton => Driver.FindElement(By.Id("onetrust-accept-btn-handler"));
    private IWebElement nextButton => Driver.FindElement(By.Name("username-submit"));
    private IWebElement passwordTextbox => Driver.FindElement(By.Name("password"));
    private IWebElement signInButton => Driver.FindElement(By.Name("password-submit"));
    private IWebElement userNameTextbox => Driver.FindElement(By.Name("username"));
    private IReadOnlyCollection<IWebElement> signInFormUserNameTextBox => Driver.FindElements(By.Name("username"));
    private IReadOnlyCollection<IWebElement> signInFormPasswordTextBox => Driver.FindElements(By.Id("signInFormPassword"));
    private IReadOnlyCollection<IWebElement> signInFormSubmitButton => Driver.FindElements(By.Name("signInSubmitButton"));

    // Methods to access elements on page
    public void ClickAcceptCookie() => acceptAllCookiesButton.Click();
    public void ClickNextButton() => nextButton.Click();
    public void ClickSignInButton() => signInButton.Click();
    public void EnterPassword(string pwd) => passwordTextbox.SendKeys(pwd);
    public void EnterUserName(string usrName) => userNameTextbox.SendKeys(usrName);
    public void EnterSignInFormUserName(string usrName) => signInFormUserNameTextBox.ElementAt(1).SendKeys(usrName);
    public void EnterSignInFormPassword(string pwd) => signInFormPasswordTextBox.ElementAt(1).SendKeys(pwd);
    public void ClickSignInFormButton() => signInFormSubmitButton.ElementAt(1).Click();
    public bool IsUserNameTextBoxDisplayed() => userNameTextbox.Displayed;

  }
}
