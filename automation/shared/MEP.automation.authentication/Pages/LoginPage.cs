using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.authentication.Pages
{
  public class LoginPage : BasePageModel
  {    
    private By _byPasswordTextBox => By.CssSelector(".modal-content.background-customizable.modal-content-mobile.visible-md.visible-lg #signInFormPassword");    
    private By _bySubmitButton => By.CssSelector(".modal-content.background-customizable.modal-content-mobile.visible-md.visible-lg .btn.btn-primary.submitButton-customizable");
    private By _byUserNameTextBox => By.CssSelector(".modal-content.background-customizable.modal-content-mobile.visible-md.visible-lg #signInFormUsername");

    public LoginPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void EnterUserName(string userName)
    {
      ActionsHelper.Click(_byUserNameTextBox);
      ActionsHelper.SendKeys(_byUserNameTextBox, userName);
    }

    public void EnterPassword(string password)
    {
      ActionsHelper.Click(_byPasswordTextBox);
      ActionsHelper.SendKeys(_byPasswordTextBox, password);
    }

    public void ClickSignInButton() => ActionsHelper.Click(_bySubmitButton);
  }
}
