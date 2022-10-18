using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System.Threading;
using System;
using SeleniumExtras.WaitHelpers;

namespace analyticsPortal_e2e.Pages
{
  public class UICommonPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public UICommonPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    private By _byCATopHeader = By.Id("ca-header");
    private By _byCALogoTopHeader = By.CssSelector("#logoLink > a");
    private By _byCALogoId = By.Id("logoLink");
    private By _byMenuButton = By.CssSelector("#menuButton > a");
    private By _byMenuBtnDiv = By.CssSelector("#menuButton");
    private By _byHomeButton = By.CssSelector("#mainSidebar a[href='/home'] > span > i");
    private By _byHomeButtonText = By.CssSelector("#mainSidebar a[href='/home']");
    private By _byReportsButton = By.CssSelector("li > a[href = '/reports'] > span > i");  
    private By _byReportsButtonText = By.CssSelector("li > a[href = '/reports']");
    private By _byContactsButton = By.CssSelector("li > a[href = '/contacts'] > span > i");
    private By _byContactsButtonText = By.CssSelector("li > a[href = '/contacts']");
    private By _byAlertsButton = By.CssSelector("li > a[href = '/alerts'] > span");
    private By _byAlertsButtonText = By.CssSelector("li > a[href = '/alerts'] > span > em");
    private By _byHelpButton = By.CssSelector("li > a[href = '/help'] > span");
    private By _byHelpButtonText = By.CssSelector("li > a[href = '/help'] > span > em");
    private By _byProfileButton = By.CssSelector("#profileButton > a");
    private By _byProfileEmailAddress = By.CssSelector("div.modal-body > div > div.body-text:nth-child(1)");
    private By _byProfileCancelButton = By.CssSelector("button.btn.btn-outline-dark");
    private By _byLogoutButton = By.CssSelector("#logoutButton > a");

    private IWebElement menuButton => WebDriver.FindElement(_byMenuButton);
    private IWebElement homeButton => WebDriver.FindElement(_byHomeButton);
    private IWebElement reportsButton => WebDriver.FindElement(_byReportsButton);
    private IWebElement contactsButton => WebDriver.FindElement(_byContactsButton);
    private IWebElement alertsButton => WebDriver.FindElement(_byAlertsButton);
    private IWebElement helpButton => WebDriver.FindElement(_byHelpButton);
    private IWebElement profileButton => WebDriver.FindElement(_byProfileButton);
    private IWebElement logoutButton => WebDriver.FindElement(_byLogoutButton);
    private IWebElement emailAddress => WebDriver.FindElement(_byProfileEmailAddress);
    private IWebElement myProfileCancelButton => WebDriver.FindElement(_byProfileCancelButton);


    // Methods to access elements
    public void ClickHomeButton() => homeButton.Click();
    public void ClickReportsButton() => reportsButton.Click();
    public void ClickContactsButton() => contactsButton.Click();
    public void ClickAlertsButton() => alertsButton.Click();
    public void ClickHelpButton() => helpButton.Click();
    public void ClickLogoutButton() => logoutButton.Click();

    public void clickHomeButton() => homeButton.Click();
    public void clickReportsButton() => reportsButton.Click();
    public void clickContactsButton() => contactsButton.Click();
    public void clickAlertsButton() => alertsButton.Click();
    public void clickHelpButton() => helpButton.Click();

    public bool IsHomeButtonDisplayed()
    {
      bool isDisplayed;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(homeButton, Times.MINUTE);
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public void ClickMyProfile() => profileButton.Click();
    public void PressEscapeKeyShowMyProfile() => profileButton.SendKeys(Keys.Escape);
    public string GetMyProfileEmailAddress() => ActionsHelper.ReturnText(emailAddress, _byProfileEmailAddress);
    public void ClickMyProfileCancelButton() => myProfileCancelButton.Click();


    public void MenuBtnClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(30));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byMenuButton));
    }

    public void MenuBtnClickableWait2()
      {
      _waitHelper.WaitUntilElementToBeClickable(menuButton, 30000);     // 
    }

    public void clickTileMyProfile() => profileButton.Click();
    private void pressEscapeKeyShowMyProfile() => profileButton.SendKeys(Keys.Escape);
    //public void EnterUserName(string usrName) => userNameTextbox.SendKeys(usrName);

  }
}
