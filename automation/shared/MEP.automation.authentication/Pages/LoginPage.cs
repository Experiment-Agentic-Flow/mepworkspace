using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.authentication.Pages
{
  public class LoginPage : BasePageModel
  {
    private By _byUserNameTextBox => By.Id("signInFormUsername");
    private By _byPasswordTextBox => By.Id("signInFormPassword");
    private By _bySubmitButton => By.Name("signInSubmitButton");

    public LoginPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void EnterUserName(string userName)
    {
      var element = ActionsHelper.Click(_byUserNameTextBox, 1);
      ActionsHelper.SendKeys(element, userName);
    }

    public void EnterPassword(string password)
    {
      var element = ActionsHelper.Click(_byPasswordTextBox, 1);
      ActionsHelper.SendKeys(element, password);
    }

    public void ClickSignInButton() => ActionsHelper.Click(_bySubmitButton, 1);
  }
}
