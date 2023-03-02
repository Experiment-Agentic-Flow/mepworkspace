using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Mail;

namespace analyticsPortal_e2e.Pages
{
  public class HelpPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public HelpPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    //   HELP page elements 
    private By _byContactInfoCard = By.Id("help-card-contact");
    private By _byContactInformationCardTitle = By.Id("help-title-contact");
    private By _byContactInformationButton = By.Id("help-button-contact");
    private By _byContactInfoCloseModalX = By.CssSelector("button.close > span");
    private By _byLicensingCardTitle = By.XPath("//h3[text()='Licensing']");
    private By _byLicensingButton = By.XPath("//a[text()='Go to Portal']");
    private By _byUserGuideMfgButtons = By.XPath("//a[text()='Open User Guide PDF']");
    private By _byMfgAllTitles = By.CssSelector("h3[id^=\"help-\"]");
    private By _byMfgAllText = By.CssSelector("p[id^=\"help-\"]");
    private By _byContactInfoLinks = By.CssSelector("li > a[title= 'Opens in a new window']");
    private By _byContactInfoModal = By.CssSelector("div > app-contact-information");
    private By _byContactInfoModalTitle = By.CssSelector("h5#contactinformation-title");
    private By _byContactInfoModalTwitter = By.CssSelector("a[href= 'https://twitter.com/TrimbleMEP']");
    private By _byContactInfoModalFacebook = By.CssSelector("a[href= 'https://www.facebook.com/TrimbleMEP/']");
    private By _byContactInfoModalYoutube = By.CssSelector("a[href= 'https://www.youtube.com/c/TrimbleMEP']");
    private By _byContactInfoModalLinkedin = By.CssSelector("a[href= 'https://www.linkedin.com/showcase/trimble-mep']");
    private By _byManufUserGuideButton = By.Id("help-button-manufguide");
    private By _byContractorOverviewButton = By.Id("help-button-contractorguide");
    private By _byAnalyticsScoreOverviewButton = By.Id("help-button-score");
    private By _byPDFbody = By.TagName("body");

    private IWebElement contactInformationCardTitle => WebDriver.FindElement(_byContactInformationCardTitle);
    private IWebElement licensingCardTitle => WebDriver.FindElement(_byLicensingCardTitle);
    private IWebElement licensingButton => WebDriver.FindElement(_byContactInformationButton);
    private IWebElement allTileElements => WebDriver.FindElement(_byContactInformationButton);
    private IReadOnlyCollection<IWebElement> _allHelpPageTitles => WebDriver.FindElements(By.CssSelector("h3[id ^= 'help-']"));
    private IReadOnlyCollection<IWebElement> _allHelpTextDescriptions => WebDriver.FindElements(By.CssSelector("p[id ^= 'help-']"));
    private IReadOnlyCollection<IWebElement> _allContactInfoLinks => WebDriver.FindElements(_byContactInfoLinks);

    // Methods to access Elements"
    public void ClickContactInfoButton() => ActionsHelper.Click(_byContactInformationButton);
    public void ClickContactInfoCloseButton() => ActionsHelper.Click(_byContactInfoCloseModalX);
    public bool FindFirstUserGuideButton() => ActionsHelper.DoesElementExist(_byUserGuideMfgButtons);
    public void ClickManufUserGuideButton() => ActionsHelper.Click(_byManufUserGuideButton);
    public void ClickContractorOverviewButton() => ActionsHelper.Click(_byContractorOverviewButton);
    public void ClickAnalyticsScoreOverviewButton() => ActionsHelper.Click(_byAnalyticsScoreOverviewButton);
    public List<string> GetAllTitles() => ActionsHelper.ReturnTexts(_allHelpPageTitles, _byMfgAllTitles);
    public List<string> GetAllTextDescriptions() => ActionsHelper.ReturnTexts(_allHelpTextDescriptions, _byMfgAllText);  // _byContactInfoLinks
    public List<string> GetAllContactInfoLinks() => ActionsHelper.ReturnTexts(_allContactInfoLinks, _byContactInfoLinks);
    public string FindContactInfoTwitterLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalTwitter, "href");
    public string FindContactInfoFacebookLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalFacebook, "href");
    public string FindContactInfoYoutubeLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalYoutube, "href");
    public string FindContactInfoLinkedinLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalLinkedin, "href");
    public string ContactInformationModalTitle() => ActionsHelper.ReturnText(_byContactInfoModalTitle);
    public bool ContactInformationModalisDisplayed() => ActionsHelper.IsElementDisplayed(_byContactInfoModal);

    public void ContactInfoCardClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byContactInfoCard));
    }

    public bool IsHelpPageDisplayed()
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementTextPresent(contactInformationCardTitle, "Contact Information");
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public bool IsContactModalDisplayed()
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementTextPresent(contactInformationCardTitle, "Contact Information");
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

  }
}
