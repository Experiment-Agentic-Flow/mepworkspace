using MEP.automation.authentication.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium.Support.UI;
using System;
using System.Threading;

namespace MEP.automation.authentication.Helper
{
  public class LoginHelper
  {
    WebDriverContext _webDriverContext;
    public LoginHelper(WebDriverContext webDriverContext)
    {
      _webDriverContext = webDriverContext;
    }
    public void LoginToSite(string userName, string password, string userAccType)
    {
      LoginPage logonPage = new LoginPage(_webDriverContext);
      WebDriverWait wait = new WebDriverWait(_webDriverContext.WebDriver, TimeSpan.FromSeconds(60));
      Thread.Sleep(2000); // Need to manually complete captcha
      if (userAccType == "automation")
      {
        wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains("test-automation-stg"));
        logonPage.EnterSignInFormUserName(userName);
        logonPage.EnterSignInFormPassword(password);
        logonPage.ClickSignInFormButton();
      }
      else
      {
        wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains("id.trimblecloud.com/ui/sign_in.html"));
        logonPage.ClickAcceptCookie();
        logonPage.EnterUserName(userName);
        logonPage.ClickNextButton();
        logonPage.EnterPassword(password);
        logonPage.ClickSignInButton();
      }
    }
  }
}
