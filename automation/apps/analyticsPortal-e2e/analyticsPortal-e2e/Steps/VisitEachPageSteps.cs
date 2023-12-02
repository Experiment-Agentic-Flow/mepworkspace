using analyticsPortal_e2e.Helper;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using Microsoft.Extensions.Azure;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

[assembly: CollectionBehavior(MaxParallelThreads = 1)]
namespace analyticsPortal_e2e.Steps
{
  [Binding]
  public sealed class VisitEachPageSteps                
  {
    private readonly ScenarioContext _scenarioContext;
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly CANavHelper _modusNavHelper;
    private readonly DataHelper _dataHelper;
    string testRole;
    string nextPage;
    List<bool> pageLoaded;
    List<string> allPages;
    private WaitHelper _waitHelper;

    public VisitEachPageSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _modusNavHelper = new CANavHelper(_webDriverManager, scenarioContext, output);
      _output = output;
      testRole = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      pageLoaded = new List<bool>();
      allPages = new List<string>();
    }

    [Given(@"the user '(.*)' has logged in")]
    public void GivenLoggedInAsUser(string role) 
    {
      _webDriverManager.SwitchWebDriver(role);
    }

    [When(@"User lands on the default page")]
    public void WhenLandsOnTheDefaultPage() 
    {
      nextPage = "Default";
      _modusNavHelper.WaitForDefaultPageLoaded(testRole);
      string defaultpage = _dataHelper.GetDataSetting(testRole, "DefaultPage");
      pageLoaded.Add(_modusNavHelper.VerifyPageLoaded(defaultpage));
      allPages.Add(defaultpage);
    }

    [When(@"User navigates to (.*) page in CA")]
    public void WhenUserNavigatesToNextPageInCA(string next) 
    {
      nextPage = next;
      string targetPage = _dataHelper.GetDataSetting(testRole, nextPage + "Page");    // read setting for 'next' page for specified 'testRole'  
      _modusNavHelper.NavigateToPage(targetPage);
      _waitHelper.PowerNap("large");
      pageLoaded.Add(_modusNavHelper.VerifyPageLoaded(targetPage));
      allPages.Add(targetPage);
    }

    [Then(@"Assert all expected pages are displayed")]
    public void ThenAllExpectedPagesAreDisplayed() 
    {
      for (int x= 0; x < pageLoaded.Count(); x++)
      {
        _output.WriteLine(" --- Page name: {0},  result: {1}", allPages[x], pageLoaded[x].ToString()); 
        Assert.True(pageLoaded[x]);                                                 // validate the result for visiting each target page
      }
    }
  }
}
