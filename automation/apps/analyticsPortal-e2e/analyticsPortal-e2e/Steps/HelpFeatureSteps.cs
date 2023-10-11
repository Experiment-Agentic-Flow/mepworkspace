using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  [Binding]
  public class HelpFeatureSteps
  {
    private readonly ScenarioContext _scenarioContext;
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly CANavHelper _modusNavHelper;
    private readonly DataHelper _dataHelper;
    private readonly CAPageHelper _modusPageHelper;
    private readonly HelpPage _helpPage;
    private string testRole;
    private List<bool> pageLoaded;
    private List<string> pageTitles;
    private List<string> pageText;
    private string modalOpened;
    private List<string> modalText;
    private WaitHelper _waitHelper;
    private bool pdfValidated;

    public HelpFeatureSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _modusNavHelper = new CANavHelper(_webDriverManager, scenarioContext, output);
      _modusPageHelper = new CAPageHelper(_webDriverManager, output);
      _helpPage = new HelpPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _output = output;
      modalOpened = "";
      modalText = new List<string>();
      pageLoaded = new List<bool>();
      pageTitles = new List<string>();
      pageText = new List<string>();
      pdfValidated = false;
      testRole = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Given(@"User opens the Help page")]
    public void GivenUserOpensTheHelpPage()
    {
      _waitHelper.PowerNap("medium");
      _modusNavHelper.NavigateToPage("Help");
      if (testRole == "Manufacturer")
        pageLoaded.Add(_modusNavHelper.VerifyPageLoaded("HelpMFG"));
      else if (testRole == "Contractor")
        pageLoaded.Add(_modusNavHelper.VerifyPageLoaded("HelpCTR"));
      else if (testRole == "InternalUser")
        pageLoaded.Add(_modusNavHelper.VerifyPageLoaded("HelpINT"));
    }

    [When(@"Read the text from each Tile on Help page")]
    public void WhenReadTheTextFromEachTileOnHelpPage()
    {
      // Capture tile names, text description for all tiles on HELP page - for each User role
      pageLoaded.ForEach(p => _output.WriteLine("----  pageLoaded= " + p.ToString()));
      pageTitles = _helpPage.GetAllTitles();
      foreach (var title in pageTitles)
      {
        _output.WriteLine("titles >" + title + "<");
      }

      pageText = _helpPage.GetAllTextDescriptions();
      foreach (var textDescription in pageText)
      {
        _output.WriteLine("text >" + textDescription + "<");
      }
    }

    [Then(@"Text is correct on all Help-page tiles for this User role")]
    public void ThenTextIsCorrectOnAllHelp_PageTilesForThisUserRole()
    {
      // Compare title names to expected page titles - for each User role
      List<string> helpdt = _dataHelper.GetHelpData(testRole);
      bool titlesResult = Enumerable.SequenceEqual(pageTitles, helpdt);
      _output.WriteLine("  ---- Titles comparison: " + titlesResult.ToString());

      // Compare the text description on each tile to expected text description - for each User role
      List<string> helpText = _dataHelper.GetHelpDataText(testRole);
      bool textDescriptionResult = Enumerable.SequenceEqual(pageText, helpText);
      _output.WriteLine("  ---- Text description comparison: " + textDescriptionResult.ToString());

      Assert.True(titlesResult);
      Assert.True(textDescriptionResult);
    }

    [When(@"Click button: Open Contact Information")]
    public void WhenClickButtonOpenContactInformation()
    {
      _helpPage.ClickContactInfoButton();
      _scenarioContext.Add("modalName", "ContactInformation");
      modalOpened = "ContactInformation";
      _waitHelper.PowerNap("medium");
    }

    [Then(@"Verify the expected modal opens")]
    public void ThenVerifyTheExpectedModalOpens()
    {
      bool modalResult = false;

      switch (_scenarioContext.Get<string>("modalName"))
      {
        case "ContactInformation":
          modalResult = _modusPageHelper.IsContactInfoModalOpen();    // check if modal is open, check title of modal
          modalText = _modusPageHelper.GetAllContactInfoLinks();      // capture text from Links on Contact Info modal
          foreach (var contact in modalText)
          {
            _output.WriteLine("## contact link: " + contact);
          }
          List<string> modalData = _dataHelper.GetModalText("ContactInformation");
          Assert.True(modalText.ToHashSet().SetEquals(modalData));   // check Modal-links match expected 
          _helpPage.ClickContactInfoCloseButton();
          break;
        case "TermsOfService":
          modalResult = _helpPage.IsTosModalOpen();  
          _helpPage.ClickTOSCloseButton();
          break;
      }

      _waitHelper.PowerNap("medium");
      Assert.True(modalResult);
    }

    [When(@"Click button: Show My Profile")]
    public void WhenClickButtonShowMyProfile()
    {
      throw new PendingStepException();
    }

    [When(@"Click button: Show Subscriptions")]
    public void WhenClickButtonShowSubscriptions()
    {
      throw new PendingStepException();
    }

    [When(@"Click button: Show About Info")]
    public void WhenClickButtonShowAboutInfo()
    {
      throw new PendingStepException();
    }

    [When(@"Click button: Manufacturer - Open User Guide PDF")]
    public void WhenClickButtonManufacturer_OpenUserGuidePDF()
    {
      _helpPage.ClickManufUserGuideButton();
      _waitHelper.PowerNap("medium");
      pdfValidated = _modusPageHelper.IsPdfOpenedInNewBrowserTab("ManufacturerUserGuidePDF");
    }

    [When(@"Click button: Contractor - Open Overview PDF")]
    public void WhenClickButtonContractor_OpenOverviewPDF()
    {
      _helpPage.ClickContractorOverviewButton();
      _waitHelper.PowerNap("medium");
      pdfValidated = _modusPageHelper.IsPdfOpenedInNewBrowserTab("ContractorOverviewPDF");
    }

    [When(@"Click button: Analytics Score Overview - Open PDF")]
    public void WhenClickButtonAnalyticsScoreOverview_OpenPDF()
    {
      _helpPage.ClickAnalyticsScoreOverviewButton();
      _waitHelper.PowerNap("medium"); 
      pdfValidated = _modusPageHelper.IsPdfOpenedInNewBrowserTab("AnalyticsScoreOverviewPDF");
    }

    [Then(@"Verify the expected PDF file opens")]
    public void ThenVerifyTheExpectedPDFFileOpens()
    {
      _output.WriteLine("  ---- assert the expected PDF has been validated"); 
      Assert.True(pdfValidated);
    }

    [When(@"Click button: Licensing - Go to Portal")]
    public void WhenClickButtonLicensing_GoToPortal()
    {
      _helpPage.ClickLicensingPortalButton();   
      _waitHelper.PowerNap("medium");
    }

    [Then(@"Verify the Trimble Licensing site opens")]
    public void ThenVerifyTheTrimbleLicensingSiteOpens()
    {
      bool licenseSignIn = _modusPageHelper.IsLicensingPortalOpenInNewBrowserTab();
      _waitHelper.PowerNap("medium");
      Assert.True(licenseSignIn);
    }

    [When(@"Click button: Show Terms")]
    public void WhenClickButtonShowTerms()
    {
      _helpPage.ClickTOSButton();
      _scenarioContext.Add("modalName", "TermsOfService");
      _waitHelper.PowerNap("medium");
    }

  }
}
