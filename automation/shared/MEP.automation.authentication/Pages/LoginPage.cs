using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.authentication.Pages
{
  public class LoginPage : BasePageModel
  {
    private WebDriverManager _webDriverContext;
    public LoginPage(WebDriverManager webDriverContext) : base(webDriverContext)
    {
      _webDriverContext = webDriverContext;
    }

    // Elements on the page
    //private IWebElement acceptAllCookiesButton => WebDriver.FindElement(By.Id("onetrust-accept-btn-handler"));
    //private IWebElement nextButton => WebDriver.FindElement(By.Name("username-submit"));
    //private IWebElement passwordTextbox => WebDriver.FindElement(By.Name("password"));
    //private IWebElement signInButton => WebDriver.FindElement(By.Name("password-submit"));
    //private IWebElement userNameTextbox => WebDriver.FindElement(By.Name("username"));
    private IWebElement _userNameTextBox => WebDriver.FindElement(By.Id("signInFormUsername"));
    private IWebElement _passwordTextBox => WebDriver.FindElement(By.Id("signInFormPassword"));
    private IWebElement _submitButton => WebDriver.FindElement(By.Name("signInSubmitButton"));

    // Methods to access elements on page
    //public void ClickAcceptCookie()
    //  {
    //  ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
    //  WaitHelper waitHelper = new WaitHelper(_webDriverContext);

    //  waitHelper.WaitUntilUrlContains("id.trimblecloud.com/ui/sign_in.html");
    //  actionsHelper.Click(acceptAllCookiesButton);
    //  }
    //public void ClickNextButton()
    //  {
    //  ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
    //  actionsHelper.Click(nextButton);
    //  }
    //public void ClickSignInButton()
    //  {
    //  ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
    //  actionsHelper.Click(signInButton);
    //  }
    //public void EnterPassword(string password)
    //  {
    //  ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
    //  actionsHelper.SendKeys(passwordTextbox, password);
    //  }
    //public void EnterUserName(string uesrName)
    //  {
    //  ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
    //  actionsHelper.SendKeys(userNameTextbox, uesrName);
    //  }
    public void EnterUserName(string userName)
    {
      WaitHelper.WaitUntilUrlContains("test-automation-stg", 300);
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
