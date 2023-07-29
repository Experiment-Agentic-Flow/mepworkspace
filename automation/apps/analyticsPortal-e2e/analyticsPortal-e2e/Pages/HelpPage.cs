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

    private By _byAllTilesTextDescriptions = By.CssSelector("p[id^=\"helpPara\"]");
    private By _byAllTilesTitles = By.CssSelector("h3[id^=\"helpTitle\"]");
    private By _byAnalyticsScoreOverviewButton = By.Id("helpButtonScore");
    private By _byContactInfoCloseModalX = By.CssSelector("button.close > span");
    private By _byContactInfoLinks = By.CssSelector("li > a[title= 'Opens in a new window']");
    private By _byContactInfoModal = By.CssSelector("div > app-contact-information");
    private By _byContactInfoModalFacebook = By.CssSelector("a[href= 'https://www.facebook.com/TrimbleMEP/']");
    private By _byContactInfoModalLinkedin = By.CssSelector("a[href= 'https://www.linkedin.com/showcase/trimble-mep']");
    private By _byContactInfoModalTitle = By.Id("contactInformationTitle");
    private By _byContactInfoModalTwitter = By.CssSelector("a[href= 'https://twitter.com/TrimbleMEP']");
    private By _byContactInfoModalYoutube = By.CssSelector("a[href= 'https://www.youtube.com/c/TrimbleMEP']");
    private By _byContactInformationButton = By.Id("helpButtonContact");
    private By _byContactInformationCardTitle = By.Id("helpTitleContact");
    private By _byContractorOverviewButton = By.Id("helpButtonContractorguide");
    private By _byDivAllTilesContainer = By.CssSelector("div.cards-container");
    private By _byLicensingPortalButton = By.Id("helpButtonLicensing");
    private By _byManufUserGuideButton = By.Id("helpButtonManufguide");
    private By _byTosAgreeButton = By.Id("agree-button");
    private By _byTOSButton = By.Id("helpButtonTos");
    private By _byTosDisagreeButton = By.Id("disagree-button");
    private By _byTosModalBody = By.CssSelector("div.modal-body");
    private By _byTosModalBodyHeaderText = By.CssSelector("div.modal-body > p");
    private By _byTOSmodalCloseButton = By.CssSelector("div.tos > div > button.close");
    private By _byTosModalTitle = By.Id("termsOfServiceTitle");
    private By _byTOSscrollmodal = By.Id("termsOfServiceScrollModal");

    #endregion By Locators

    #region IWebElements

    private IReadOnlyCollection<IWebElement> _allContactInfoLinks => WebDriver.FindElements(_byContactInfoLinks);
    private IReadOnlyCollection<IWebElement> _allHelpPageTitles => WebDriver.FindElements(By.CssSelector("h3[id ^= 'helpTitle']"));
    private IReadOnlyCollection<IWebElement> _allHelpTextDescriptions => WebDriver.FindElements(By.CssSelector("p[id ^= 'helpPara']"));

    #endregion

    #region Methods for All except Contact Info
    public void AllTilesContainerClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byDivAllTilesContainer));
    }

    public void ClickManufUserGuideButton() => ActionsHelper.Click(_byManufUserGuideButton);
    public void ClickContractorOverviewButton() => ActionsHelper.Click(_byContractorOverviewButton);
    public void ClickAnalyticsScoreOverviewButton() => ActionsHelper.Click(_byAnalyticsScoreOverviewButton);
    public List<string> GetAllTitles() => ActionsHelper.ReturnTexts(_allHelpPageTitles, _byAllTilesTitles);
    public List<string> GetAllTextDescriptions() => ActionsHelper.ReturnTexts(_allHelpTextDescriptions, _byAllTilesTextDescriptions);

    public void ClickLicensingPortalButton() => ActionsHelper.Click(_byLicensingPortalButton);

    public void ClickTOSButton() => ActionsHelper.Click(_byTOSButton);
    public void ClickTOSCloseButton() => ActionsHelper.Click(_byTOSmodalCloseButton);
    public bool TosModalIsDisplayed() => ActionsHelper.IsElementDisplayed(_byTosModalBody);
    public string TOSModalTitle() => ActionsHelper.ReturnText(_byTosModalTitle);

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

    #endregion

    #region Methods for Contact Info

    public List<string> GetAllContactInfoLinks() => ActionsHelper.ReturnTexts(_allContactInfoLinks, _byContactInfoLinks);
    public string FindContactInfoTwitterLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalTwitter, "href");
    public string FindContactInfoFacebookLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalFacebook, "href");
    public string FindContactInfoYoutubeLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalYoutube, "href");
    public string FindContactInfoLinkedinLink() => ActionsHelper.ReturnAttributeValue(_byContactInfoModalLinkedin, "href");
    public string ContactInformationModalTitle() => ActionsHelper.ReturnText(_byContactInfoModalTitle);
    public bool ContactInformationModalIsDisplayed() => ActionsHelper.IsElementDisplayed(_byContactInfoModal);

    public void ClickContactInfoButton() => ActionsHelper.Click(_byContactInformationButton);
    public void ClickContactInfoCloseButton() => ActionsHelper.Click(_byContactInfoCloseModalX);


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

    #endregion
  }
}
