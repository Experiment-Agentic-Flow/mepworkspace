using MEP.automation.authentication.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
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
      UserSettingsPage userSettingsPage = new UserSettingsPage(Driver);
      WebDriverWait wait = new WebDriverWait(Driver, TimeSpan.FromSeconds(15));
      logonPage.ClickAcceptCookie();
      logonPage.EnterUserName(usrName);
      logonPage.ClickNextButton();
      
      if (userAccType == "automation")
      {
        wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains("test-automation-stg"));
        logonPage.EnterSignInFormUserName(usrName);
        logonPage.EnterSignInFormPassword(pwd);
        logonPage.ClickSignInFormButton();
      }
      else
      {
          logonPage.EnterPassword(pwd);
          logonPage.ClickSignInButton();
      }
      wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains("projects"));
      }
    public string GetUrl() => Driver.Url;
  }
}
