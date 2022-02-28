using MEP.automation.authentication.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium.Support.UI;
using System;
using System.Threading;

namespace MEP.automation.authentication.Helper
  {
  public class LogonHelper
    {
    WebDriverContext _webDriverContext;
    public LogonHelper(WebDriverContext webDriverContext)
      {
      _webDriverContext = webDriverContext;
      }
    public void LogonToSite(string userName, string password, string userAccType)
      {
      LogonPage logonPage = new LogonPage(_webDriverContext);
      Thread.Sleep(800);

      WebDriverWait wait = new WebDriverWait(_webDriverContext.WebDriver, TimeSpan.FromSeconds(15));
      Thread.Sleep(1000); // Need to manually complete captcha
      if (userAccType == "automation")
        {
        //wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains("test-automation-stg"));

        logonPage.EnterSignInFormUserName(userName);
        logonPage.EnterSignInFormPassword(password);
        logonPage.ClickSignInFormButton();
        }
      else
        {
        logonPage.ClickAcceptCookie();
        logonPage.EnterUserName(userName);
        logonPage.ClickNextButton();
        logonPage.EnterPassword(password);
        logonPage.ClickSignInButton();
        }
      wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains("projects"));
      }
    }
  }
