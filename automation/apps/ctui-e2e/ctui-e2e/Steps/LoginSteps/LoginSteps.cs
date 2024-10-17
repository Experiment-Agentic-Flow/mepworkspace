//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.assemblyLibrary.Pages.UserSettings;
//using MEP.automation.core;
//using MEP.automation.core.Configuration;
//using MEP.automation.core.Helpers;
//using TechTalk.SpecFlow;
//using Xunit;

//namespace ctui_e2e.Steps.LoginSteps
//{
//  [Binding]
//  public class LoginSteps
//  {
//    private WebDriverManager _webDriverManager;
//    private UserSettingsPage _userSettingsPage;
//    private AssembliesHelper _assembliesHelper;

//    public LoginSteps(WebDriverManager webDriverManager, UserSettingsPage userSettingsPage, AssembliesHelper assembliesHelper)
//    {
//      _webDriverManager = webDriverManager;
//      _userSettingsPage = userSettingsPage;
//      _assembliesHelper = assembliesHelper;
//    }

//    [Given(@"the estimator for (.*) has logged in")]
//    public void GivenTheEstimatorForHasLoggedIn(string regionIndustry)
//    {
//      _webDriverManager.SwitchWebDriver(regionIndustry);
//    }

//    [Then(@"the estimator is presented with the assemblies page")]
//    public void ThenTheEstimatorIsPresentedWithTheAssembliesPage()
//    {
//      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
//      waitHelper.WaitUntilUrlContains("assemblies");

//      string URL = _assembliesHelper.GetUrl();
//      Assert.Equal(URL, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assemblies");
//    }

//    [Given(@"the assemblies page has loaded")]
//    public void GivenTheAssembliesPageHasLoaded()
//    {
//      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
//      waitHelper.WaitUntilUrlContains("assemblies");
//    }

//    [When(@"the estimator for (.*) selects to signout")]
//    public void WhenTheEstimatorForSelectsToSignout(string regionIndustry)
//    {
//      _userSettingsPage.ClickUserSettings();
//      _userSettingsPage.ClickSignOutButton();
//    }

//    [When(@"then cancels the signout process")]
//    public void WhenThenCancelsTheSignoutProcess()
//    {
//      _userSettingsPage.ClickCancelSignOutButton();
//    }

//    [Then(@"the estimator remains on assemblies page")]
//    public void ThenTheEstimatorRemainsOnAssembliesPage()
//    {
//      string URL = _assembliesHelper.GetUrl();
//      Assert.Equal(URL, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assemblies");
//    }
//  }
//}
