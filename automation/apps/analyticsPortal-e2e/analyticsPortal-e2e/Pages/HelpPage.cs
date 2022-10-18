using MEP.automation.core;
//using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;
using System.Collections.Generic;
using System.Linq;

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
    private By _byUserGuideMfgButtons = By.XPath("//a[text()='Open User Guide PDF']");

    private IWebElement contactInformationCard => WebDriver.FindElement(_byContactInforCard);
    private IWebElement contactInformationCardTitle => WebDriver.FindElement(_byContactInformationCardTitle);
    private IWebElement contactInformationButton => WebDriver.FindElement(_byContactInformationButton);
    private IWebElement licensingCardTitle => WebDriver.FindElement(_byLicensingCardTitle);
    private IWebElement licensingButton => WebDriver.FindElement(_byContactInformationButton);
    private IReadOnlyCollection<IWebElement> _allUserGuideMfgButtons => WebDriver.FindElements(By.XPath("//a[text()='Open User Guide PDF']"));

    // Methods to access Elements
    public bool WaitForContactInformationCardToDisplay() => ActionsHelper.IsElementDisplayed(contactInformationCard, 3000);
    public void ClickFirstUserGuideButton() => ActionsHelper.Click(_allUserGuideMfgButtons.ElementAt(0));
    public bool FindFirstUserGuideButton() => ActionsHelper.DoesElementExist(_byUserGuideMfgButtons);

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
