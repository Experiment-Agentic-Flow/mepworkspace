using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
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
    private readonly ModusNavHelper _modusNavHelper;
    private readonly DataHelper _dataHelper;
    private readonly UICommonPage _uICommonPage;
    private readonly ModusPageHelper _modusPageHelper;
    private readonly HelpPage _helpPage;
    string testRole;
    List<bool> pageLoaded;
    List<string> tileElement;
    List<string> titleElement;
    List<string> paragraphElement;
    List<string> pageTitles;
    List<string> pageText;
    private string modalOpened;
    List<string> modalText;
    private WaitHelper _waitHelper;
    private bool pdfValidated;

    public HelpFeatureSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _uICommonPage = new UICommonPage(_webDriverManager);
      _modusNavHelper = new ModusNavHelper(_webDriverManager, output);
      _modusPageHelper = new ModusPageHelper(_webDriverManager, output);
      _helpPage = new HelpPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _output = output;
      pageLoaded = new List<bool>();
      pageTitles = new List<string>();
      pageText = new List<string>();
      modalOpened = "";
      modalText = new List<string>();
      testRole = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _waitHelper = new WaitHelper(_webDriverManager);
      pdfValidated = false;
    }

    [Given(@"User opens the Help page")]
    public void GivenUserOpensTheHelpPage()
    {
      _waitHelper.PowerNap("large");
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
      modalOpened = "ContactInformation";
      _waitHelper.PowerNap("medium");
    }

    [Then(@"Verify the expected modal opens")]
    public void ThenVerifyTheExpectedModalOpens()
    {
      bool modalResult = false;
      bool modalLinks = false;

      if (modalOpened == "ContactInformation")
      {
        modalResult = _modusPageHelper.IsContactInfoModalOpen();    // check if modal is open, check title of modal
        modalText = _modusPageHelper.GetAllContactInfoLinks();      // capture text of Links on Contact Info modal, check they match expected 
        foreach (var contact in modalText)
        {
          _output.WriteLine("## contact link: " + contact);
        }
        List<string> modalData = _dataHelper.GetModalText("ContactInformation");
        modalLinks = modalText.ToHashSet().SetEquals(modalData);
        _helpPage.ClickContactInfoCloseButton();
      }
 
      Assert.True(modalLinks);
      Assert.True(modalResult);
      _waitHelper.PowerNap("medium");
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
      pdfValidated = _modusPageHelper.CheckIfPdfOpenedNewBrowserTab("ManufacturerUserGuidePDF");
      _output.WriteLine("  ---- Switch browser tabs, assert the Manuf User Guide PDF was validated");
    }

    [When(@"Click button: Contractor - Open Overview PDF")]
    public void WhenClickButtonContractor_OpenOverviewPDF()
    {
      _helpPage.ClickContractorOverviewButton();
      _waitHelper.PowerNap("medium");
      pdfValidated = _modusPageHelper.CheckIfPdfOpenedNewBrowserTab("ContractorOverviewPDF");
      _output.WriteLine("  ---- Switch browser tabs, assert the Contractor Overview PDF was validated");
    }

    [When(@"Click button: Analytics Score Overview - Open PDF")]
    public void WhenClickButtonAnalyticsScoreOverview_OpenPDF()
    {
      _helpPage.ClickAnalyticsScoreOverviewButton();
      _waitHelper.PowerNap("medium"); 
      pdfValidated = _modusPageHelper.CheckIfPdfOpenedNewBrowserTab("AnalyticsScoreOverviewPDF");
      _output.WriteLine("  ---- Switch browser tabs, assert the Contractor Overview PDF was validated");
    }

    [Then(@"Verify the expected PDF file opens")]
    public void ThenVerifyTheExpectedPDFFileOpens()
    {
      _output.WriteLine("  ---- assert the expected PDF has been validated");
      Assert.True(pdfValidated);
    }

  }
}
