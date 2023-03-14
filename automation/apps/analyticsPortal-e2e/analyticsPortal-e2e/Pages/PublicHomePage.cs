using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace analyticsPortal_e2e.Pages
{
  class PublicHomePage : BasePageModel
  {

    public PublicHomePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _bySigninLoadingAnimationLogo = By.CssSelector("div.loader > img[alt='Loading Animation']");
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

    #endregion

    #region Methods

    public void WaitForSignInLogoToBeInvisible() => ActionsHelper.IsElementInvisible(_bySigninLoadingAnimationLogo);
    public void ClickSigninButton() => ActionsHelper.Click(_bySigninLink);
    public void ClickLearnAboutContractorsLink() => ActionsHelper.Click(_byLearnAboutContractors);
    public void ClickLearnAboutManufacturersLink() => ActionsHelper.Click(_byLearnAboutManufacturers);

    #endregion

  }
}
