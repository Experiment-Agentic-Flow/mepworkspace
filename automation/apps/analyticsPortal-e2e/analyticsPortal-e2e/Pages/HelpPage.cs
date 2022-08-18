using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;

namespace analyticsPortal_e2e.Pages
{
  class HelpPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WebDriverWait _webDriverWait;

    public HelpPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
    }

    //   HELP page elements 
    private By _byContactInforCard = By.CssSelector("div#contactCard > img");
    private By _byContactInformationCardTitle = By.XPath("//h3[text()='Contact Information']");
    private By _byContactInformationButton = By.XPath("//a[text()='Open Contact Information']");
    private By _byLicensingCardTitle = By.XPath("//h3[text()='Licensing']");
    private By _byLicensingButton = By.XPath("//a[text()='Go to Portal']");

    private IWebElement contactInformationCard => WebDriver.FindElement(_byContactInforCard);
    private IWebElement contactInformationCardTitle => WebDriver.FindElement(_byContactInformationCardTitle);
    private IWebElement contactInformationButton => WebDriver.FindElement(_byContactInformationButton);
    private IWebElement licensingCardTitle => WebDriver.FindElement(_byLicensingCardTitle);
    private IWebElement licensingButton => WebDriver.FindElement(_byContactInformationButton);

    // Methods to access Elements
    public bool WaitForContactInformationCardToDisplay() => ActionsHelper.IsElementDisplayed(contactInformationCard, 3000);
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

  }
}
