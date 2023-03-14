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

    private By _byMenuButton = By.CssSelector("#header-button-menu > a");
    private By _byMenuBtnDiv = By.CssSelector("#header-button-menu");
    private By _byHomeButton = By.CssSelector("#mainSidebar a[href='/home'] > span > i");
    private By _byReportsButton = By.CssSelector("li > a[href = '/reports'] > span > i");  
    private By _byContactsButton = By.CssSelector("li > a[href = '/contacts'] > span > i");
    private By _byAlertsButton = By.CssSelector("li > a[href = '/alerts'] > span");
    private By _byHelpButton = By.CssSelector("li > a[href = '/help'] > span");
    private By _byHelpButtonId = By.Id("nav-link-help");
    private By _byProfileButton = By.CssSelector("#profileButton > a");
    private By _byProfileEmailAddress = By.CssSelector("div.modal-body > div > div.body-text:nth-child(1)");
    private By _byProfileCancelButton = By.CssSelector("button.btn.btn-outline-dark");
    private By _byLogoutButton = By.CssSelector("#logoutButton > a");

    #endregion

    #region Methods

    public void ClickHomeButton() => ActionsHelper.Click(_byHomeButton);
    public void ClickReportsButton() => ActionsHelper.Click(_byReportsButton);
    public void ClickContactsButton() => ActionsHelper.Click(_byContactsButton);
    public void ClickAlertsButton() => ActionsHelper.Click(_byAlertsButton);
    public void ClickHelpButton() => ActionsHelper.Click(_byHelpButton);
    public void ClickLogoutButton() => ActionsHelper.Click(_byLogoutButton);
    public void ClickMyProfile() => ActionsHelper.Click(_byProfileButton);
    public string GetMyProfileEmailAddress() => ActionsHelper.ReturnText(_byProfileEmailAddress);
    public void ClickMyProfileCancelButton() => ActionsHelper.Click(_byProfileCancelButton);
    //public void MenuBtnWaitElementIsVisible() => _waitHelper.WaitUntilElementIsVisible(_byMenuButton, 45000);

    public void MenuBtnClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));

      wait.Until(ExpectedConditions.ElementToBeClickable(_byMenuButton));
    }

    public void NavigationButtonsClickableWait(string locator)
    {
      By _byElement = By.Id(locator);
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byElement));
    }

    #endregion
  }
}
