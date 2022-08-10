using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;

namespace analyticsPortal_e2e.Pages
{
  class ContactsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WebDriverWait _webDriverWait;
    public ContactsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _webDriverWait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
    }

    //  Elements
    private By _byLoadingContactsModal = By.CssSelector("div.modal-content > app-spinner");
    private By _byContactsPageDefaultText = By.CssSelector("div.lead-text > span");
    private By _byContactsPageTitleText = By.CssSelector("div > h4");

    private IWebElement ContactsPageDefaultText => WebDriver.FindElement(_byContactsPageDefaultText);
    private IWebElement ContactsPageTitleText => WebDriver.FindElement(_byContactsPageTitleText);
    //private IWebElement ReportsTabName => WebDriver.FindElement(By.CssSelector("a > span[ng-reflect-tooltip='Click to go to ']'" + tabNae + "']"));


    // Methods to access Elements
    public bool IsContactsPageDisplayed()
    {
      bool isDisplayed;
      bool isLoadingContactsModalClosed;
      bool combinedResult;
      try
      {
        //isDisplayed = ActionsHelper.IsElementDisplayed(ContactsPageDefaultText, Times.MINUTE);
        isDisplayed = ActionsHelper.IsElementTextPresent(ContactsPageTitleText, "Contacts");
        //var textDisplayed = ActionsHelper.ReturnText(analytcisScoreTitleCSS, ContactsPageTitleText);
      }
      catch
      {
        isDisplayed = false;
      }

      try
      {
        isLoadingContactsModalClosed = ActionsHelper.IsElementInvisible(_byLoadingContactsModal);
      }
      catch
      {
        isLoadingContactsModalClosed = false;
      }

      combinedResult = (isDisplayed && isLoadingContactsModalClosed);
      return combinedResult;
    }

  }
}
