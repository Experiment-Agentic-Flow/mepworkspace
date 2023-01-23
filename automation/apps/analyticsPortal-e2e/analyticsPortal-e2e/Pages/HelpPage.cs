using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System.Collections.Generic;
using System.Linq;
using System.Net.Mail;

namespace analyticsPortal_e2e.Pages
{
  public class HelpPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WebDriverWait _webDriverWait;

    public HelpPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    //   HELP page elements 
    private By _byContactInforCard = By.Id("help-card-contact");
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

    // By elements needed - MFG:  AnalyticsScoreOverview, ReleaseNotes, MyProfile, Subscriptions, About, TOS
    // By elements needed - Internal:  CA Overview, Userguide-Distr, AnalyticsScoreOverview, ReleaseNotes-Mfg, ReleaseNotes-Ctr, ReleaseNotes-Distr
    // By elements needed - Contractor: CA Overview

    private IWebElement contactInformationCardTitle => WebDriver.FindElement(_byContactInformationCardTitle);
    private IWebElement licensingCardTitle => WebDriver.FindElement(_byLicensingCardTitle);
    private IWebElement licensingButton => WebDriver.FindElement(_byContactInformationButton);
    private IWebElement allTileElements => WebDriver.FindElement(_byContactInformationButton);
    private IReadOnlyCollection<IWebElement> _allUserGuideMfgButtons => WebDriver.FindElements(By.XPath("//a[text()='Open User Guide PDF']"));
    private IReadOnlyCollection<IWebElement> _allHelpPageTitles => WebDriver.FindElements(By.CssSelector("h3[id ^= 'help-']"));
    private IReadOnlyCollection<IWebElement> _allHelpTextDescriptions => WebDriver.FindElements(By.CssSelector("p[id ^= 'help-']"));
    private IReadOnlyCollection<IWebElement> _allContactInfoLinks => WebDriver.FindElements(_byContactInfoLinks);
    //private IWebElement _contactInfoModal => WebDriver.FindElement(_byContactInfoModal);
    //private IWebElement _contactInfoModalTitle => WebDriver.FindElement(_byContactInfoModalTitle);


    // Methods to access Elements"
    public void ClickContactInfoButton() => ActionsHelper.Click(_byContactInformationButton);
    public void ClickContactInfoCloseButton() => ActionsHelper.Click(_byContactInfoCloseModalX);
    public bool WaitForContactInformationCardToDisplay() => ActionsHelper.IsElementDisplayed(_byContactInforCard);
    public void ClickFirstUserGuideButton() => ActionsHelper.Click(_allUserGuideMfgButtons.ElementAt(0));
    public bool FindFirstUserGuideButton() => ActionsHelper.DoesElementExist(_byUserGuideMfgButtons);
    public List<string> GetAllTitles() => ActionsHelper.ReturnTexts(_allHelpPageTitles, _byMfgAllTitles);
    public List<string> GetAllTextDescriptions() => ActionsHelper.ReturnTexts(_allHelpTextDescriptions, _byMfgAllText);  // _byContactInfoLinks
    public List<string> GetAllContactInfoLinks() => ActionsHelper.ReturnTexts(_allContactInfoLinks, _byContactInfoLinks);
    //public bool FindContactInfoTwitterLink() => ActionsHelper.DoesElementExist(_byContactInfoModalTwitter);
    //public bool FindContactInfoFacebookLink() => ActionsHelper.DoesElementExist(_byContactInfoModalFacebook);
    //public bool FindContactInfoYoutubeLink() => ActionsHelper.DoesElementExist(_byContactInfoModalYoutube);
    //public bool FindContactInfoLinkedinLink() => ActionsHelper.DoesElementExist(_byContactInfoModalLinkedin);
    public string FindContactInfoTwitterLink2() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalTwitter, "href");
    public string FindContactInfoFacebookLink2() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalFacebook, "href");
    public string FindContactInfoYoutubeLink2() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalYoutube, "href");
    public string FindContactInfoLinkedinLink2() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalLinkedin, "href");
    public string ContactInformationModalTitle() => ActionsHelper.ReturnText(_byContactInfoModalTitle);
    public bool ContactInformationModalisDisplayed() => ActionsHelper.IsElementDisplayed(_byContactInfoModal);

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
