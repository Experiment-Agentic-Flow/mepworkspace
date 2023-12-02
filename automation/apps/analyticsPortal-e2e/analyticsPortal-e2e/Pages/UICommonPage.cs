using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;

namespace analyticsPortal_e2e.Pages
{
  public class UICommonPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private readonly Actions _actions;

    public UICommonPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _actions = new Actions(_webDriverManager.WebDriver);
    }

    string getColor() => ActionsHelper.ReturnCssValue(_byChooseCustomerElement, "color");

    #region By Locators

    private By _byMenuButton = By.CssSelector("#headerButtonMenu > a");
    private By _byMenuBtnDiv = By.CssSelector("#headerButtonMenu");
    private By _byHomeButton = By.Id("navLinkHome");                     
    private By _byReportsButton = By.Id("navLinkReports");            
    private By _byContactsButton = By.CssSelector("li > a[href = '/contacts'] > span > i");
    private By _byAlertsButton = By.Id("navLinkAlerts");
    private By _byForecastButton = By.Id("navLinkForecast");
    private By _byHelpButton = By.Id("navLinkHelp");                        
    private By _byLogoutButton = By.CssSelector("#headerButtonLogout > a");
    private By _byAlertsIcon = By.Id("navIconAlerts");
    private By _byHomeIcon = By.Id("navIconHome");
    private By _byReportsIcon = By.Id("navIconReports");
    private By _byForecastIcon = By.Id("navIconForecast");
    private By _byHelpIcon = By.Id("navIconHelp");
    private By _byMainSidebar = By.Id("mainSidebar");
    private By _byChooseCustomerElement = By.Id("headerParentCustomerName");
    private By _byMyProfileButton = By.Id("headerButtonProfile");
    private By _byChooseCustomerAnchorElement = By.CssSelector("#headerParentCustomerName > a");
    private By _byAllTextTopHeader = By.CssSelector("nav[id='caHeader']");
    private By _byModalContainerBackgroundElement = By.CssSelector("modal-container.modal");
    private By _byUnexpectedError = By.CssSelector("app-error > div");
    private By _byDataLoadingModal = By.Id("dataLoadingModal");

    #endregion

    #region Methods

    public void ClickHomeButton() => ActionsHelper.Click(_byHomeIcon);
    public void ClickReportsButton() => ActionsHelper.Click(_byReportsIcon);
    public void ClickContactsButton() => ActionsHelper.Click(_byContactsButton);
    public void ClickAlertsButton() => ActionsHelper.Click(_byAlertsIcon);
    public void ClickForecastButton() => ActionsHelper.Click(_byForecastIcon);
    public void ClickHelpButton() => ActionsHelper.Click(_byHelpIcon);
    public void ClickLogoutButton() => ActionsHelper.Click(_byLogoutButton);
    public void ClickMyProfileTopHeader() => ActionsHelper.Click(_byMyProfileButton);
    public void ClickChooseCustomerTopHeader() => ActionsHelper.Click(_byChooseCustomerElement);
    public void WaitForChooseCustomerElement() => WaitHelper.WaitUntilElementIsVisible(_byChooseCustomerAnchorElement);  // waits for rendering, after GET AllChildren request finishes
    public string GetTextChooseCustomerElement() => ActionsHelper.ReturnText(_byChooseCustomerAnchorElement);
    public string GetAllTextTopHeader() => ActionsHelper.ReturnText(_byAllTextTopHeader);
    public string GetCurrentUrl() => ActionsHelper.GetUrl();
    public void ClickMainSidebar() => ActionsHelper.Click(_byMainSidebar);
    public void WaitForModalContainerIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byModalContainerBackgroundElement);
    public void ClickModalContainerBackgroundElement() => ActionsHelper.DoubleClick(_byModalContainerBackgroundElement);
    public string ReturnTextUnexpectedError() => ActionsHelper.ReturnText(_byUnexpectedError);     // An Unexpected Error Occurred!
    public void WaitForDataLoadingModalToBeVisible(string text) => ActionsHelper.IsElementTextPresent(_byDataLoadingModal, text);
    public void WaitForDataLoadingModalToClose() => ActionsHelper.IsElementInvisible(_byDataLoadingModal);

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

    public void PressEscKey()             // replace with clicking on   #modusBody  element, to close any open Modal windows left open from a test failure
    {
      _actions.Reset();
      _actions.SendKeys(Keys.Escape).Perform();
    }

    #endregion
  }
}
