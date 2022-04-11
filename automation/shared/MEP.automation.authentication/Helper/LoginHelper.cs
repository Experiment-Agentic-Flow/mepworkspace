using MEP.automation.authentication.Pages;
using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium.Support.UI;
using System;

namespace MEP.automation.authentication.Helper
{
  public class LoginHelper
  {
    private WebDriverManager _webDriverManager;
    public LoginHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }
    public void LoginToSite(string userName, string password)
    {
      LoginPage loginPage = new LoginPage(_webDriverManager);

      WebDriverWait wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
      wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains("test-automation-stg"));

      loginPage.EnterUserName(userName);
      loginPage.EnterPassword(password);
      loginPage.ClickSignInButton();
    }
  }
}
