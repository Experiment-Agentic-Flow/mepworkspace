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


    // Methods to access Elements
    public bool WaitForGettingContactsModalToClose() => ActionsHelper.IsElementInvisible(_byLoadingContactsModal, 5000);
    public bool IsContactsPageDisplayed()
    {
      bool isDisplayed;
      try
      {
        isDisplayed = ActionsHelper.IsElementTextPresent(ContactsPageTitleText, "Contacts");
        //var textDisplayed = ActionsHelper.ReturnText(analytcisScoreTitleCSS, ContactsPageTitleText);
      }
      catch
      {
        isDisplayed = false;
      }

      return isDisplayed;
    }

  }
}
