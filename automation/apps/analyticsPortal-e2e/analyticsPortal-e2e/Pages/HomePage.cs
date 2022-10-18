using MEP.automation.core;
//using MEP.automation.core.Pages;
using OpenQA.Selenium;

namespace analyticsPortal_e2e.Pages
{
  class HomePage : BasePageModel
  {
    public HomePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    //   Home page elements - Internal and Contractor users

    private By _byMyProfileCard = By.CssSelector("div.card > img[alt='My Profile']");
    private By _byDefaultTitlePBI = By.CssSelector("h2#defaultTitle");
    private By _byAboutInfoCloseButton = By.CssSelector("div > app-about > div.modal-footer > button");
    private By _byMfgModusContent = By.CssSelector("div.modus-content");
    private IWebElement myProfileCard => WebDriver.FindElement(_byMyProfileCard);
    private IWebElement gotoReportsButton => WebDriver.FindElement(By.Id("reportsLink"));                // Internal, Contractor users
    private IWebElement gotoContactsButton => WebDriver.FindElement(By.CssSelector("div > a[href='/contacts']"));    // Contractor user
    private IWebElement gotoNotificationsButton => WebDriver.FindElement(By.CssSelector("div > a[href='/notifications']"));    // Internal, Contractor users
    private IWebElement gotoHelpButton => WebDriver.FindElement(By.CssSelector("div > a[href='/help']"));  // "div > a[routerLink='/help']"         // Internal, Contractor users
    private IWebElement showMyProfileButton => WebDriver.FindElement(By.XPath("//a[text()='Show My Profile']"));          // Internal, Contractor users
    private IWebElement showSubscriptionsButton => WebDriver.FindElement(By.XPath("//a[text()='Show Subscriptions']"));    // Internal, Contractor users
    private IWebElement showAboutInfoButton => WebDriver.FindElement(By.XPath("//a[text()='Show About Info']"));         // Internal, Contractor users
    private IWebElement aboutInfoCloseButton => WebDriver.FindElement(_byAboutInfoCloseButton);
    private IWebElement showTermsButton => WebDriver.FindElement(By.XPath("//a[text()='Show Terms']"));            //  Internal, Contractor users
    private IWebElement goToPortalButton => WebDriver.FindElement(By.XPath("//a[text()='Go to Portal']"));        // Internal, Contractor users
    private IWebElement licensingLink => WebDriver.FindElement(By.CssSelector("div > a[href^='https://meplicensing.']"));

    //  Home page elements -  Manufacturer User
    private By _byPBILoadingImg => By.CssSelector("#pbi-svg-loading > div > img:nth-child(3)");
    private By _byAnalyticsScoreCSS = By.CssSelector("app-home-manufacturer div:nth-child(1) > div.title > div.card-text");
    private IWebElement analyticsScoreTitleCSS => WebDriver.FindElement(_byAnalyticsScoreCSS);
    private IWebElement analyticsScoreTitle => WebDriver.FindElement(By.XPath("//div[text()='Analytics Score']"));
    private IWebElement adsMoreDetailsButton => WebDriver.FindElement(By.CssSelector("div.title > div > button[routerLink = '/reports/ads']"));
    private IWebElement searchMoreDetailsButton => WebDriver.FindElement(By.CssSelector("div.title > div > button[routerLink = '/reports/itemSearch']"));


    // Methods to access elements
    public bool WaitForMyProfileCardToDisplay() => ActionsHelper.IsElementDisplayed(myProfileCard);
    public void ClickGoToReportsButton() => gotoReportsButton.Click();
    public void ClickShowAboutInfoButton() => showAboutInfoButton.Click();
    public void ClickTileMyProfile() => showMyProfileButton.Click();
    public void PressEscapeKeyShowMyProfile() => showMyProfileButton.SendKeys(Keys.Escape);
    public void WaitForPowerBILoadingImageToClose() => ActionsHelper.IsElementInvisible(_byPBILoadingImg, 10000);
    private void PressEscapeKeyShowAboutInfoKey() => showAboutInfoButton.SendKeys(Keys.Escape);
    private void PressCloseAboutInfoButton() => aboutInfoCloseButton.Click();
    public void WaitForHomePageContentToDisplay() => WaitHelper.WaitUntilElementIsVisible(_byMfgModusContent, 10000);

    public bool IsGoToReportsButtonDisplayed()            // Contractor User
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(gotoReportsButton);
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public bool IsAnalyticsScoreReportsDisplayed()            // Manufacturer User
    {
      bool isDisplayed;
      WaitForPowerBILoadingImageToClose();

      try
      {
        isDisplayed = ActionsHelper.IsElementTextPresent(analyticsScoreTitleCSS, "Engagement Trends");     // (analytcisScoreTitleCSS, "Analytics Score");
      }
      catch
      {
        isDisplayed = false;
      }

      return isDisplayed;
    }

    public bool IsShowAboutInfoButtonDisplayed()            // Internal User
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementEnabled(showAboutInfoButton);
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

  }
}
