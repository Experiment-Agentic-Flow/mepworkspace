using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;

namespace analyticsPortal_e2e.Pages
{
  class HomePage : BasePageModel
  {

    public HomePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    //   Home page elements - Internal and Contractor users
    private IWebElement gotoReportsButton => WebDriver.FindElement(By.Id("reportsLink"));                // Internal, Contractor users
    private IWebElement gotoContactsButton => WebDriver.FindElement(By.CssSelector("div > a[href='/contacts']"));    // Contractor user
    private IWebElement gotoNotificationsButton => WebDriver.FindElement(By.CssSelector("div > a[href='/notifications']"));    // Internal, Contractor users
    private IWebElement gotoHelpButton => WebDriver.FindElement(By.CssSelector("div > a[href='/help']"));  // "div > a[routerLink='/help']"         // Internal, Contractor users
    private IWebElement showMyProfileButton => WebDriver.FindElement(By.XPath("//a[text()='Show My Profile']"));          // Internal, Contractor users
    private IWebElement showSubscriptionsButton => WebDriver.FindElement(By.XPath("//a[text()='Show Subscriptions']"));    // Internal, Contractor users
    private IWebElement showAboutInfoButton => WebDriver.FindElement(By.XPath("//a[text()='Show About Info']"));         // Internal, Contractor users
    private IWebElement showTermsButton => WebDriver.FindElement(By.XPath("//a[text()='Show Terms']"));            //  Internal, Contractor users
    private IWebElement goToPortalButton => WebDriver.FindElement(By.XPath("//a[text()='Go to Portal']"));        // By.CssSelector("div > a[href^='https://meplicensing.']")    // Internal, Contractor users


    //  Home page elements -  Manufacturer User
    private By _byPBILoadingImg => By.CssSelector("#pbi-svg-loading > div > img:nth-child(3)");

    private IWebElement analyticsScoreTitle => WebDriver.FindElement(By.XPath("//div[text()='Analytics Score']"));
    private By _byAnalyticsScoreCSS = By.CssSelector("app-home-manufacturer div:nth-child(1) > div.title > div.card-text");
    private IWebElement analyticsScoreTitleCSS => WebDriver.FindElement(_byAnalyticsScoreCSS);

    private IWebElement adsMoreDetailsButton => WebDriver.FindElement(By.CssSelector("div.title > div > button[routerLink = '/reports/ads']"));
    private IWebElement searchMoreDetailsButton => WebDriver.FindElement(By.CssSelector("div.title > div > button[routerLink = '/reports/itemSearch']"));


    // methods
    public void clickGoToReportsButton() => gotoReportsButton.Click();
    public void clickTileMyProfile() => showMyProfileButton.Click();
    public void pressEscapeKeyShowMyProfile() => showMyProfileButton.SendKeys(Keys.Escape);
    //public void EnterUserName(string usrName) => userNameTextbox.SendKeys(usrName);
    public void WaitForPowerBILoadingImageToClose() => ActionsHelper.IsElementInvisible(_byPBILoadingImg);

    public bool IsGoToReportsButtonDisplayed()            // Manufacturer User
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(gotoReportsButton);
        //var textDisplayed = ActionsHelper.ReturnText(analyticsScoreTitleCSS, _byAnalyticsScoreCSS);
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
      bool isPBILoadingImgClosed;
      bool combinedResult;
      WaitForPowerBILoadingImageToClose();

      try
      {
        isDisplayed = ActionsHelper.IsElementTextPresent(analyticsScoreTitleCSS, "Engagement Trends");     // (analytcisScoreTitleCSS, "Analytics Score");
        //isDisplayed = ActionsHelper.IsElementDisplayed(analyticsScoreTitle, Times.MINUTE);
        //var textDisplayed = ActionsHelper.ReturnText(analyticsScoreTitleCSS, _byAnalyticsScoreCSS);
      }
      catch
      {
        isDisplayed = false;
      }
      //try
      //{
      //  //isPBIDisplayed = ActionsHelper.IsElementDisplayed(trimbleReportPBI, Times.MINUTE);    // this always returns False
      //  isPBILoadingImgClosed = ActionsHelper.IsElementInvisible(_byPBILoadingImg);
      //}
      //catch
      //{
      //  isPBILoadingImgClosed = false;
      //}

      //combinedResult = (isDisplayed && isPBILoadingImgClosed);
      //return combinedResult;
      return isDisplayed;
    }


  }
}
