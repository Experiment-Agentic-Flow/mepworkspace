using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;
using System.Collections.Generic;

namespace analyticsPortal_e2e.Pages
{
  public class HelpPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public HelpPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    #region By Locators

    private By _byDivAllTilesContainer = By.CssSelector("div.cards-container");
    private By _byContactInformationCardTitle = By.Id("help-title-contact");
    private By _byContactInformationButton = By.Id("help-button-contact");
    private By _byContactInfoCloseModalX = By.CssSelector("button.close > span");
    private By _byAllTilesTitles = By.CssSelector("h3[id^=\"help-\"]");
    private By _byAllTilesTextDescriptions = By.CssSelector("p[id^=\"help-\"]");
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

    private By _byLicensingCardTitle = By.XPath("//h3[text()='Licensing']");   // delete?
    private By _byLicensingButton = By.XPath("//a[text()='Go to Portal']");    // delete?
    private By _byLicensingPortalButton = By.Id("help-button-licensing");
    private By _byTOSButton = By.Id("help-button-tos");
    private By _byTOSmodalCloseButton = By.CssSelector("div.tos > div > button.close");
    private By _byTosModalTitle = By.Id("terms-title");
    private By _byTosModalBody = By.CssSelector("div.modal-body");
    private By _byTosModalBodyHeaderText = By.CssSelector("div.modal-body > p");
    private By _byTosDisagreeButton = By.Id("disagree-button");
    private By _byTosAgreeButton = By.Id("agree-button");

    #endregion

    private IReadOnlyCollection<IWebElement> _allHelpPageTitles => WebDriver.FindElements(By.CssSelector("h3[id ^= 'help-']"));
    private IReadOnlyCollection<IWebElement> _allHelpTextDescriptions => WebDriver.FindElements(By.CssSelector("p[id ^= 'help-']"));
    private IReadOnlyCollection<IWebElement> _allContactInfoLinks => WebDriver.FindElements(_byContactInfoLinks);

    #region Methods
    public void ClickContactInfoButton() => ActionsHelper.Click(_byContactInformationButton);
    public void ClickContactInfoCloseButton() => ActionsHelper.Click(_byContactInfoCloseModalX);
    public void ClickManufUserGuideButton() => ActionsHelper.Click(_byManufUserGuideButton);
    public void ClickContractorOverviewButton() => ActionsHelper.Click(_byContractorOverviewButton);
    public void ClickAnalyticsScoreOverviewButton() => ActionsHelper.Click(_byAnalyticsScoreOverviewButton);
    public List<string> GetAllTitles() => ActionsHelper.ReturnTexts(_allHelpPageTitles, _byAllTilesTitles);
    public List<string> GetAllTextDescriptions() => ActionsHelper.ReturnTexts(_allHelpTextDescriptions, _byAllTilesTextDescriptions);  
    public List<string> GetAllContactInfoLinks() => ActionsHelper.ReturnTexts(_allContactInfoLinks, _byContactInfoLinks);
    public string FindContactInfoTwitterLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalTwitter, "href");
    public string FindContactInfoFacebookLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalFacebook, "href");
    public string FindContactInfoYoutubeLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalYoutube, "href");
    public string FindContactInfoLinkedinLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalLinkedin, "href");
    public string ContactInformationModalTitle() => ActionsHelper.ReturnText(_byContactInfoModalTitle);
    public bool ContactInformationModalIsDisplayed() => ActionsHelper.IsElementDisplayed(_byContactInfoModal);
    public void ClickLicensingPortalButton() => ActionsHelper.Click(_byLicensingPortalButton);
    public void ClickTOSButton() => ActionsHelper.Click(_byTOSButton);
    public void ClickTOSCloseButton() => ActionsHelper.Click(_byTOSmodalCloseButton);
    public bool TosModalIsDisplayed() => ActionsHelper.IsElementDisplayed(_byTosModalBody);  
    public string TOSModalTitle() => ActionsHelper.ReturnText(_byTosModalTitle);

    public void AllTilesContainerClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byDivAllTilesContainer));
    }

    public bool IsContactInformationTileDisplayed()
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementTextPresent(_byContactInformationCardTitle, "Contact Information");
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    #endregion

    public bool IsContactInfoModalOpen()
    {
      bool result = false;
      bool modal = ContactInformationModalIsDisplayed();
      string text = ContactInformationModalTitle();
      if (modal && text == "Contact Information")
      {
        result = true;
      }
      return result;
    }

    public bool IsTosModalOpen()
    {
      bool result = false;
      bool modal = TosModalIsDisplayed();
      string title = TOSModalTitle();
      if (modal && title == "Terms of Service")
      {
        result = true;
      }
      return result;
    }

  }
}
