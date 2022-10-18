using MEP.automation.core;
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
    }

    //  Elements
    private By _byLoadingContactsModal = By.CssSelector("div.modal-content > app-spinner");
    private By _byContactsPageDefaultText = By.CssSelector("div.lead-text > span");
    private By _byContactsPageTitleText = By.CssSelector("div > h4");
    private By _pCardCaption = By.CssSelector("p.card-caption");

    private IWebElement ContactsPageDefaultText => WebDriver.FindElement(_byContactsPageDefaultText);
    private IWebElement ContactsPageTitleText => WebDriver.FindElement(_byContactsPageTitleText);


    // Methods to access Elements
    private IWebElement GettingContactInformationModal => WebDriver.FindElement(_pCardCaption);
    public void WaitForGettingContactsModalToBeVisible() => ActionsHelper.IsElementTextPresent(GettingContactInformationModal, "Getting contact information...");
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
