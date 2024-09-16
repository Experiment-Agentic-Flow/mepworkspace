using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.navigation.Pages;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using Newtonsoft.Json;
using TechTalk.SpecFlow;
using Xunit.Abstractions;
using Xunit;

[assembly: CollectionBehavior(DisableTestParallelization = true)]
namespace ecui_e2e.Hooks
{
  [Binding]
  public sealed class Hooks
  {
    private static string _testUserAccount = String.Empty;

    public enum UserAccount
    {
      ECQAPoovin,
      ECQAVenkat,
      ECQABharath
    }

    [BeforeFeature]
    public static void BeforeFeatureRun(WebDriverManager webDriverManager)
    {
      _testUserAccount = UserAccount.ECQAVenkat.ToString();

      // To Do - Modify the below condition to verify the enum value against the json file

      if (!Enum.GetValues(typeof(UserAccount)).Cast<UserAccount>().Any(ri => ri.ToString() == _testUserAccount))
      {
        throw new Exception($"The specified regionIndustry is invalid: {_testUserAccount}");
      }
      else
      {
        webDriverManager.StartWebDriver(_testUserAccount);
      }
      if (!webDriverManager.IsWebDriverLoggedin(_testUserAccount))
      {
        var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == _testUserAccount);
        new LoginHelper(webDriverManager).LoginToSite(
        login.UserName,
        login.Password);
        CostLibrariesPage costLibrariesPage = new(webDriverManager);
        costLibrariesPage.WaitUntilAddCostLibraryButtonIsVisible();
        webDriverManager.SetDriverLoggedIn(_testUserAccount);
      }
    }

    [BeforeFeature("Estimates")]
    public static void BeforeEstimatesFeature(WebDriverManager webDriverManager, NavigationMenuHelper navigationMenuHelper)
    {
      ActionsHelper actionsHelper = new(webDriverManager);
      if (actionsHelper.GetUrl() != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates")
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates");
      }
    }

    [BeforeFeature("CostLibraries")]
    public static void BeforeCostLibrariesFeature(WebDriverManager webDriverManager)
    {
      ActionsHelper actionsHelper = new(webDriverManager);
      if (actionsHelper.GetUrl() != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries")
      {
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries");
      }
    }

    [AfterFeature]
    public static void AfterFeatureRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
