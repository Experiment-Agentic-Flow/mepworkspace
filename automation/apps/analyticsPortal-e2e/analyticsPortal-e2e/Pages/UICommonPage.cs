using Dynamitey;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;

namespace analyticsPortal_e2e.Pages
{
  public class UICommonPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public UICommonPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    #region By Locators

    private By _byMenuButton = By.CssSelector("#headerButtonMenu > a");
    private By _byMenuBtnDiv = By.CssSelector("#headerButtonMenu");
    private By _byHomeButton = By.Id("navLinkHome");                     
    private By _byReportsButton = By.Id("navLinkReports");            
    private By _byContactsButton = By.CssSelector("li > a[href = '/contacts'] > span > i");
    private By _byAlertsButton = By.Id("navLinkAlerts");
    private By _byForecastButton = By.Id("navLinkForecast");
    private By _byHelpButton = By.Id("navLinkHelp");                        
    private By _byProfileButton = By.CssSelector("#headerButtonProfile > a");
    private By _byProfileEmailAddress = By.CssSelector("div.modal-body > div.body-text:nth-child(2)");
    private By _byProfileCancelButton = By.CssSelector("button.btn.btn-outline-dark");
    private By _byLogoutButton = By.CssSelector("#headerButtonLogout > a");
    private By _byAlertsIcon = By.Id("navIconAlerts");
    private By _byHomeIcon = By.Id("navIconHome");
    private By _byReportsIcon = By.Id("navIconReports");
    private By _byForecastIcon = By.Id("navIconForecast");
    private By _byHelpIcon = By.Id("navIconHelp");
    private By _byMainSidebar = By.Id("mainSidebar");

    #endregion

    #region Methods

    public void ClickHomeButton() => ActionsHelper.Click(_byHomeIcon);
    public void ClickReportsButton() => ActionsHelper.Click(_byReportsIcon);
    public void ClickContactsButton() => ActionsHelper.Click(_byContactsButton);
    public void ClickAlertsButton() => ActionsHelper.Click(_byAlertsIcon);
    public void ClickForecastButton() => ActionsHelper.Click(_byForecastIcon);
    public void ClickHelpButton() => ActionsHelper.Click(_byHelpIcon);
    public void ClickLogoutButton() => ActionsHelper.Click(_byLogoutButton);
    public void ClickMyProfile() => ActionsHelper.Click(_byProfileButton);
    public string GetMyProfileEmailAddress() => ActionsHelper.ReturnText(_byProfileEmailAddress);
    public void ClickMyProfileCancelButton() => ActionsHelper.Click(_byProfileCancelButton);
    public string GetCurrentUrl() => ActionsHelper.GetUrl();
    public void ClickMainSidebar() => ActionsHelper.Click(_byMainSidebar);

    public void MenuBtnClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));

      wait.Until(ExpectedConditions.ElementToBeClickable(_byMenuButton));
    }

    public void NavigationButtonsClickableWait(string locatorId)
    {
      By _byElement = By.Id(locatorId);
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byElement));
    }

    #endregion
  }
}
