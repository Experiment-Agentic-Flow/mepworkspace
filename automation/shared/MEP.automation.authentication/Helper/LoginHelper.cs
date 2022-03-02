using MEP.automation.authentication.Pages;
using MEP.automation.core;
using OpenQA.Selenium.Support.UI;
using System;

namespace MEP.automation.authentication.Helper
{
  public class LoginHelper
  {
    WebDriverManager _webDriverContext;

    public LoginHelper(WebDriverManager webDriverContext)
    {
      _webDriverContext = webDriverContext;
    }
    public void LoginToSite(string userName, string password)
    {
      LoginPage loginPage = new LoginPage(_webDriverContext);

      loginPage.EnterUserName(userName);
      loginPage.EnterPassword(password);
      loginPage.ClickSignInButton();
    }
  }
}
