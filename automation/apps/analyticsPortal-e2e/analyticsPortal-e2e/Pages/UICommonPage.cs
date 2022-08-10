using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.core.Helper;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;
using System.Threading;

namespace analyticsPortal_e2e.Pages
{
  public class UICommonPage : BasePageModel
  {

    private WebDriverManager _webDriverManager;
    //private WebDriverWait _webDriverWait;
    private WaitHelper _waitHelper;
    public UICommonPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      //_webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));

    }

    private By _byCATopHeader = By.Id("ca-header");
    private By _byCALogoTopHeader = By.CssSelector("#logoLink > a");
    private By _byMenuButton = By.CssSelector("#menuButton > a");
    private By _byHomeButton = By.CssSelector("#mainSidebar a[href='/home'] > span > i");
    private By _byHomeButtonText = By.CssSelector("#mainSidebar a[href='/home']");
    private By _byReportsButton = By.CssSelector("li > a[href = '/reports'] > span > i");         //  li > a[href = '/reports'] > span > i
    private By _byReportsButtonText = By.CssSelector("li > a[href = '/reports']");
    private By _byContactsButton = By.CssSelector("li > a[href = '/contacts'] > span > i");
    private By _byContactsButtonText = By.CssSelector("li > a[href = '/contacts']");
    private By _byAlertsButton = By.CssSelector("li > a[href = '/alerts'] > span");
    private By _byAlertsButtonText = By.CssSelector("li > a[href = '/alerts'] > span > em");
    private By _byHelpButton = By.CssSelector("li > a[href = '/help'] > span");
    //private By _byHelpButtonText = By.CssSelector("li > a[href = '/help'] > span > em");
    private By _byProfileButton = By.CssSelector("#profileButton > a");
    private By _byLogoutButton = By.CssSelector("#logoutButton > a");

    private IWebElement menuButton => WebDriver.FindElement(_byMenuButton);
    private IWebElement homeButton => WebDriver.FindElement(_byHomeButton);
    private IWebElement reportsButton => WebDriver.FindElement(_byReportsButton);
    private IWebElement contactsButton => WebDriver.FindElement(_byContactsButton);
    private IWebElement alertsButton => WebDriver.FindElement(_byAlertsButton);
    private IWebElement helpButton => WebDriver.FindElement(_byHelpButton);
    private IWebElement profileButton => WebDriver.FindElement(_byProfileButton);
    private IWebElement logoutButton => WebDriver.FindElement(_byLogoutButton);


    // Methods to access elements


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

    private void NavigateTo(string nextPage)
    {
      Thread.Sleep(2000);
      switch (nextPage)
      {
        case "Home":
          homeButton.Click();
          _waitHelper.WaitUntilUrlContains("home", Times.MINUTE);
          break;
        case "Reports":
          reportsButton.Click();
          _waitHelper.WaitUntilUrlContains("reports", Times.MINUTE);
          break;
        case "Contacts":
          contactsButton.Click();
          _waitHelper.WaitUntilUrlContains("contacts", Times.MINUTE);
          break;
        case "Alerts":
          alertsButton.Click();
          _waitHelper.WaitUntilUrlContains("alerts", Times.MINUTE);
          break;
        case "Help":
          helpButton.Click();
          _waitHelper.WaitUntilUrlContains("help", Times.MINUTE);
          break;
        default:
          //_output.WriteLine("Invalid page");
          break;
      }
    }

    public void clickTileMyProfile() => profileButton.Click();
    private void pressEscapeKeyShowMyProfile() => profileButton.SendKeys(Keys.Escape);
    //public void EnterUserName(string usrName) => userNameTextbox.SendKeys(usrName);


  }
}
