using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;

namespace analyticsPortal_e2e.Pages
{
  class PublicHomePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WebDriverWait _webDriverWait;
    private WaitHelper _waitHelper;

    public PublicHomePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    // Elements
    private By _byAcquiringSignInSpinner = By.CssSelector("app-login > div > p.card-caption");
    private By _bySigninLoadingAnimationLogo = By.CssSelector("div.loader > img[alt='Loading Animation']");
    private By _pCardCaption = By.CssSelector("p.card-caption");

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

    private IWebElement signinLoadingAnimationLogo => WebDriver.FindElement(_pCardCaption);
    private IWebElement caLogin => WebDriver.FindElement(_bySigninLink);
    private IWebElement topBannerPageTitle => WebDriver.FindElement(_byTopBannerPageTitle);

    private IWebElement learnAboutContractorsLink => WebDriver.FindElement(_byLearnAboutContractors);
    private IWebElement learnAboutManufacturersLink => WebDriver.FindElement(_byLearnAboutManufacturers);

    // Methods to access elements
    public void WaitForSignInLogoToBeVisible() => ActionsHelper.IsElementTextPresent(signinLoadingAnimationLogo, "Acquiring User Information...");
    public void WaitForSignInLogoToBeInvisible() => ActionsHelper.IsElementInvisible(_bySigninLoadingAnimationLogo);
    public void WaitForSignInLinkToBeVisible() => ActionsHelper.IsElementTextPresent(caLogin, "Sign In", 8000);
    public void SignInLinkClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(30));
      wait.Until(ExpectedConditions.ElementToBeClickable(caLogin));
    }
    public void ClickSigninButton() => caLogin.Click();

    public void ClickLearnAboutContractorsLink() => learnAboutContractorsLink.Click();
    public void ClickLearnAboutManufacturersLink() => learnAboutManufacturersLink.Click();
    public string getPageTitle => WebDriver.Title;

    public bool WaitForAuthenticatedLoginToFinish()      
    {
      bool isDisplayed;
      bool isLoadingDataModalClosed;
      bool combinedResult;
      try
      {
        isDisplayed = ActionsHelper.IsElementInvisible(_byAcquiringSignInSpinner);
      }
      catch
      {
        isDisplayed = false;
      }

      try
      {
        isLoadingDataModalClosed = ActionsHelper.IsElementInvisible(_bySigninLoadingAnimationLogo);
      }
      catch
      {
        isLoadingDataModalClosed = false;
      }

      combinedResult = (isDisplayed && isLoadingDataModalClosed);
      return combinedResult;
    }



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

  }
}
