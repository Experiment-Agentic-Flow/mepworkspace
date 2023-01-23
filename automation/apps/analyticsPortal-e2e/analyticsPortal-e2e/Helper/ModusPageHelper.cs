using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections.Generic;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class ModusPageHelper
  {
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private readonly UICommonPage _uICommonPage;
    private readonly PublicHomePage _publicHomePage;
    private readonly HomePage _homePage;
    private readonly ReportsPage _reportsPage;
    private readonly ContactsPage _contactsPage;
    private readonly AlertsPage _alertsPage;
    private readonly HelpPage _helpPage;
    private readonly TidPage _tidPage;
    private ITestOutputHelper _output;

    public ModusPageHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _uICommonPage = new UICommonPage(_webDriverManager);
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _homePage = new HomePage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _contactsPage = new ContactsPage(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _helpPage = new HelpPage(_webDriverManager);
      _tidPage = new TidPage(_webDriverManager);
      _output = output;
    }

    public void ClickContactInformationButton()
    {
      _helpPage.ClickContactInfoButton();  
    }
    public void ClickContactInfoCloseButton()
    {
      _helpPage.ClickContactInfoCloseButton();   
    }

    public List<string> GetAllHelpPageTitles()
    {
      List<string> titles = _helpPage.GetAllTitles();
      return titles;
    }

    public List<string> GetAllHelpTextDescriptions()
    {
      List<string> text = _helpPage.GetAllTextDescriptions();
      return text;
    }

    public List<string> GetAllContactInfoLinks()
    {
      List<string> contactLinks = _helpPage.GetAllContactInfoLinks();
      contactLinks[3] = _helpPage.FindContactInfoTwitterLink2();
      contactLinks[4] = _helpPage.FindContactInfoFacebookLink2();
      contactLinks[5] = _helpPage.FindContactInfoYoutubeLink2();
      contactLinks[6] = _helpPage.FindContactInfoLinkedinLink2();
      return contactLinks;
    }

    public bool IsContactInfoModalOpen()
    {
      bool result = false;
      bool modal = _helpPage.ContactInformationModalisDisplayed();
      string text = _helpPage.ContactInformationModalTitle();
      if (modal && text == "Contact Information")
      {
        result = true;
      }
      return result;
    }

  }
}
