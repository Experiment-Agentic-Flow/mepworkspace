using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;

namespace MEP.automation.authentication.Pages
  {
  public class LoginPage : PageBase
    {
    private WebDriverContext _webDriverContext;
    public LoginPage(WebDriverContext webDriverContext) : base(webDriverContext)
      {
      _webDriverContext = webDriverContext;
      }

    // Elements on the page
    //private IWebElement acceptAllCookiesButton => WebDriver.FindElement(By.Id("onetrust-accept-btn-handler"));
    //private IWebElement nextButton => WebDriver.FindElement(By.Name("username-submit"));
    //private IWebElement passwordTextbox => WebDriver.FindElement(By.Name("password"));
    //private IWebElement signInButton => WebDriver.FindElement(By.Name("password-submit"));
    //private IWebElement userNameTextbox => WebDriver.FindElement(By.Name("username"));
    private IWebElement userNameTextBox => WebDriver.FindElement(By.Id("signInFormUsername"));
    private IWebElement passwordTextBox => WebDriver.FindElement(By.Id("signInFormPassword"));
    private IWebElement submitButton => WebDriver.FindElement(By.Name("signInSubmitButton"));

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
    public void EnterUserName(string uesrName)
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      WaitHelper waitHelper = new WaitHelper(_webDriverContext);

      waitHelper.WaitUntilUrlContains("test-automation-stg");
      actionsHelper.SendKeys(userNameTextBox, uesrName);
      }
    public void EnterPassword(string password)
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      actionsHelper.SendKeys(passwordTextBox, password);
      }
    public void ClickSignInButton()
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      actionsHelper.Click(submitButton);
      }
    }
  }
