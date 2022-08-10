using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;
using analyticsPortal_e2e.Helper;

namespace analyticsPortal_e2e.Pages
{
  class PublicHomePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WebDriverWait _webDriverWait;
    //private LogonHelper _logonHelper;
    //private string homepageUrlDEV = "https://dev-analyticsportal.mepdevelopment.net/?automation=true";
    //private string homepageUrlLocalHost = "http://localhost:4200/?automation=true";

    public PublicHomePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
      //_logonHelper = new LogonHelper(_webDriverManager);
    }

    // Elements
    private By _bySigninLoadingAnimationLogo = By.CssSelector("divloader > img[alt='Loading Animation']");
    private By _bySigninLink = By.CssSelector(".trimble-logo + a");
    private By _byTopBannerPageTitle = By.CssSelector("a[title='Home']");
    private By _byTrimbleLogo = By.CssSelector("app-unauthenticated-header div.trimble-logo");
    private By _byLearnAboutContractors = By.CssSelector("a[title$='Contractors']");
    private By _byLearnAboutManufacturers = By.CssSelector("a[title$='Manufacturers']");
    private By _byActivateAccountButton = By.CssSelector("div > button.account-button");
    private By _byConstrAnalyticsPlayButton = By.CssSelector("div > button.play-button");
    private By _byConstrAnalyticsArticleTitle = By.CssSelector("div > h1.article-title");
    private By _byMoreAboutTrimbleLink = By.XPath("//a[text()='More About Trimble']");
    private By _bySupportLink = By.XPath("//a[text()='Support']");
    private By _byRequestDemoLink = By.XPath("//a[text()='Request a Demo']");
    private By _byTOSLink = By.XPath("//a[text()='Terms of Service']");
    private By _byTrimbleMEPTwitterLink = By.CssSelector("li.twitter > a");
    private By _byTrimbleMEPFacebookLink = By.CssSelector("li.facebook > a");
    private By _byTrimbleMEPYoutubeLink = By.CssSelector("li.youtube > a");
    private By _byTrimbleMEPLinkedInLink = By.CssSelector("li.email > a");
    private By _byPrivacyPolicyLink = By.XPath("//a[text()='Privacy Policy']");

    private IWebElement signinLoadingAnimationLogo => WebDriver.FindElement(_bySigninLoadingAnimationLogo);
    private IWebElement caLogin => WebDriver.FindElement(_bySigninLink);
    private IWebElement topBannerPageTitle => WebDriver.FindElement(_byTopBannerPageTitle);

    private IWebElement learnAboutContractorsLink => WebDriver.FindElement(_byLearnAboutContractors);
    private IWebElement learnAboutManufacturersLink => WebDriver.FindElement(_byLearnAboutManufacturers);

    // Methods to access elements
    public void WaitForSignInLogoToBeInvisibile() => ActionsHelper.IsElementInvisible(_bySigninLoadingAnimationLogo);
    public void ClickSigninButton() => caLogin.Click();
    public void ClickLearnAboutContractorsLink() => learnAboutContractorsLink.Click();
    public void ClickLearnAboutManufacturersLink() => learnAboutManufacturersLink.Click();
    public string getPageTitle => WebDriver.Title;


    //public void GoTo()
    //{
    //  WebDriver.Navigate().GoToUrl(homepageUrlDEV);
    //  _logonHelper.page_load_complete();                             //  WaitForPageToLoad()
    //}

    public string GetUrl()
    {
      return WebDriver.Url;
    }

    public void gotoPage(string viewPage)
    {
      IWebElement link = WaitAndFindElement(By.LinkText(viewPage));
      link.Click();
    }

    private IWebElement WaitAndFindElement(By locator)
    {
      return _webDriverWait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementExists(locator));
    }

    //public void page_load_complete()
    //{
    //  _webDriverWait.Until(d => ((IJavaScriptExecutor)d).ExecuteScript("return document.readyState").Equals("complete"));
    //}

  }
}
