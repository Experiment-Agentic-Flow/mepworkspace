using MEP.automation.authentication.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading;

namespace MEP.automation.authentication.Helper
{
  public class LogonHelper
  {
    public LogonHelper(IWebDriver webDriver)
    {
      Driver = webDriver;
    }

    private IWebDriver Driver { get; }

    public void LogonToSite(string usrName, string pwd,string userAccType)
    {
      LogonPage logonPage = new LogonPage(Driver);

      Driver.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(180);
      Thread.Sleep(800);
      logonPage.ClickAcceptCookie();
      logonPage.EnterUserName(usrName);
      logonPage.ClickNextButton();
      Thread.Sleep(5000);
      if (userAccType== "automation")
      {
        logonPage.EnterSignInFormUserName(usrName);
        logonPage.EnterSignInFormPassword(pwd);
        logonPage.ClickSignInFormButton();
      }
      else
      {
        logonPage.EnterPassword(pwd);
        logonPage.ClickSignInButton();
      }
      Thread.Sleep(20000);
    }
    public string GetUrl() => Driver.Url;
  }
}
