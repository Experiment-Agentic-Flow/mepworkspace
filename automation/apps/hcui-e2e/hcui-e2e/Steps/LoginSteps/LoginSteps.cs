using hcui_e2e.Pages;
using MEP.automation.core.Configuration;
using MEP.automation.core.Steps.Logon;
using MEP.automation.project.Helper;
using OpenQA.Selenium.Support.UI;
using Shouldly;
using System;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.Login
  {
  [Binding]
  public class LoginFeatureSteps
    {
    private WebDriverContext _webDriverContext;
    private ProjectHelper _projectHelper;
    private UserSettingsPage _userSettingsPage;
    private WebDriverWait _wait;

    public LoginFeatureSteps(WebDriverContext webDriverContext,
      UserSettingsPage userSettingsPageContext,
      ProjectHelper projectHelper)
      {
      _webDriverContext = webDriverContext;
      _userSettingsPage = userSettingsPageContext;
      _projectHelper = projectHelper;
      _wait = new WebDriverWait(_webDriverContext.WebDriver, TimeSpan.FromSeconds(15));
      }

    [Given(@"the user for (.*) has logged in")]
    public void GivenIHaveJustLoggedInAsUser(string regionIndustry)
      {
      _webDriverContext.SwitchWebDriver(regionIndustry);
      }

    [Then(@"the user is presented with the projects list page")]
    public void ThenIAmTakenToTheProjectsPage()
      {
      Thread.Sleep(2000);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains("projects"));
      string URL = _projectHelper.GetUrl();
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
      }

    [When(@"the user for (.*) selects to signout")]
    public void WhenTheUserSelectsToSignout(string regionIndustry)
      {
      Thread.Sleep(5000);
      _userSettingsPage.ClickUserSettings();
      Thread.Sleep(5000);
      _userSettingsPage.ClickSignOutButton();
      }

    [When(@"then cancels the signout process")]
    public void ThenCancelsTheSignoutProcess()
      {
      Thread.Sleep(1000);
      _userSettingsPage.ClickCancelSignOutButton();
      }

    [Then(@"the user remains on projects list page")]
    public void ThenIRemainInProjectsPage()
      {
      string URL = _projectHelper.GetUrl();
      URL.ShouldBe(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
      }
    }
  }
