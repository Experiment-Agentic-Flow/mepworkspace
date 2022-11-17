using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using System.Collections;
using System.Diagnostics.CodeAnalysis;
using System.Linq;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

[assembly: CollectionBehavior(MaxParallelThreads = 1)]
namespace analyticsPortal_e2e.Steps
{
  [ExcludeFromCodeCoverage]
  [Binding]
  public sealed class VisitEachPageSteps                
  {
    private readonly ScenarioContext _scenarioContext;
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ModusNavHelper _modusNavHelper;
    private readonly DataHelper _dataHelper;
    private readonly PublicHomePage _publicHomePage;
    private readonly UICommonPage _uICommonPage;
    private readonly CALoginHelper _caLoginHelper;
    string testRole;
    string nextPage;

    public VisitEachPageSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _uICommonPage = new UICommonPage(_webDriverManager);
      _caLoginHelper = new CALoginHelper(_webDriverManager, output);
      _modusNavHelper = new ModusNavHelper(_webDriverManager, output);
      _dataHelper = new DataHelper(output);
      _output = output;
      testRole = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Given(@"the user '(.*)' has logged in")]
    public void GivenLoggedInAsUser(string role)
    {
      _webDriverManager.SwitchWebDriver(role);
    }

    [When(@"User lands on the default page")]
    public void WhenLandsOnTheDefaultPage()
    {
      _uICommonPage.MenuBtnClickableWait2();
      _modusNavHelper.WaitForDefaultPageLoaded(testRole);
    }

    [Then(@"Assert that default page is displayed")]
    public void ThenAssertThatDefaultPageIsDisplayed()
    {
      string defaultpage = _dataHelper.GetDataSetting(testRole, "DefaultPage");   // verify 'testRole' has landed on the specified page
      bool result = _modusNavHelper.VerifyPageLoaded(defaultpage);                 
      Assert.True(result);
    }

    [When(@"User navigates to (.*) page in CA")]
    public void WhenUserNavigatesToNextPageInCA(string next)
    {
      nextPage = next;
      string targetPage = _dataHelper.GetDataSetting(testRole, nextPage + "Page");    // read setting for 'next' page for specified 'testRole'  
      Thread.Sleep(1000);
      _modusNavHelper.NavigateToPage(targetPage);
    }

    [Then(@"Assert that correct page is displayed")]
    public void ThenAssertThatCorrectPageIsDisplayed()
    {
      string targetPage = _dataHelper.GetDataSetting(testRole, nextPage + "Page");
      bool result = _modusNavHelper.VerifyPageLoaded(targetPage);                         // verify 'testRole' has landed on the specified page
      _output.WriteLine("  ---- Asserting CORRECT page displayed.  targetpage= " + targetPage);
      Assert.True(result);
    }

  }
}
