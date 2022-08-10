using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using System.Diagnostics.CodeAnalysis;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  [ExcludeFromCodeCoverage]
  [Binding]
  public sealed class VisitEachPageSteps                //   class VisitEachPageSteps
  {
    private readonly ScenarioContext _scenarioContext;
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    //private WaitHelper _waitHelper;
    private readonly NavigationHelper _navigationHelper;
    private readonly DataHelper _dataHelper;
    private readonly PublicHomePage _publicHomePage;

    public VisitEachPageSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      //_waitHelper = new WaitHelper(_webDriverManager);
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _navigationHelper = new NavigationHelper(_webDriverManager, output);
      _dataHelper = new DataHelper(output);
      _output = output;
    }

    [Given(@"the user '(.*)' has logged in")]
    public void GivenLoggedInAsUser(string role)
    {
      _scenarioContext.Add("user", role);
      _webDriverManager.SwitchWebDriver(role);
      _publicHomePage.WaitForSignInLogoToBeInvisibile();
      Thread.Sleep(9000);
    }

    [When(@"User lands on the default page")]
    public void WhenLandsOnTheDefaultPage()
    {
      string testRole = _scenarioContext.Get<string>("user");
      //Thread.Sleep(2000);
      _navigationHelper.DefaultPageLoaded(testRole);

    }

    [Then(@"Assert that default page is displayed")]
    public void ThenAssertThatDefaultPageIsDisplayed()
    {
      string testRole = _scenarioContext.Get<string>("user");
      //string defaultpage = _dataHelper.GetDataSetting(testRole, "DefaultPage");
      //bool result = _navigationHelper.VerifyPageLoaded(testRole, defaultpage);              
      bool result = _navigationHelper.VerifyPageLoaded(testRole, _dataHelper.GetDataSetting(testRole, "DefaultPage"));    // verify 'user' has landed on the specified page
      Assert.True(result);
    }

    [Given(@"the user '(.*)' completed logging in to CA")]
    public void GivenUserCompletedLoggingInToCA(string role)
    {
      _scenarioContext.Add("user", role);
      _webDriverManager.SwitchWebDriver(role);
      _publicHomePage.WaitForSignInLogoToBeInvisibile();
      bool result = _navigationHelper.VerifyPageLoaded(role, _dataHelper.GetDataSetting(role, "DefaultPage"));
      Thread.Sleep(9000);
    }

    [When(@"User navigates to Second page in CA")]
    public void WhenUserNavigatesToSecondPageInCA()
    {
      _scenarioContext.Add("next", "Second");
      //string testRole = _scenarioContext.Get<string>("user");
      string secondPage = _dataHelper.GetDataSetting(_scenarioContext.Get<string>("user"), "SecondPage");
      Thread.Sleep(2000);
      _output.WriteLine("  ---- WHEN step, User: " + _scenarioContext.Get<string>("user") + "  navigating to 2nd page: " + secondPage);
      _navigationHelper.NavigateToPage(secondPage);   // read setting for 'SecondPage' for the specified 'user'  
      Thread.Sleep(10000);
    }

    [Then(@"User navigates to (.*) page in CA")]
    public void ThenUserNavigatesToNextPageInCA(string next)
    {
      _scenarioContext["next"] = next;
      //string testRole = _scenarioContext.Get<string>("user");
      string targetPage = _dataHelper.GetDataSetting(_scenarioContext.Get<string>("user"), next + "Page");
      _output.WriteLine("  ---- THEN step, User: " + _scenarioContext.Get<string>("user") + ", next: " + next + ", NAV to target page: " + targetPage);
      _navigationHelper.NavigateToPage(targetPage);
      Thread.Sleep(1000);
    }

    [Then(@"Assert that correct page is displayed")]
    public void ThenAssertThatCorrectPageIsDisplayed()
    {
      string testRole = _scenarioContext.Get<string>("user");
      string next = _scenarioContext.Get<string>("next");
      string targetPage = _dataHelper.GetDataSetting(testRole, next + "Page");
      _output.WriteLine("  ---- Asserting CORRECT page displayed.  user= " + testRole + ", next: " + next + ", targetpage: " + targetPage);

      bool result = _navigationHelper.VerifyPageLoaded(testRole, targetPage);              // verify User has landed on the specified page
      Assert.True(result);
    }

  }
}
