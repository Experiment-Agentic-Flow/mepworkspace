using liveCount_e2e.Pages.LiveCountStudio;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using System;
using System.Linq;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit.Abstractions;

namespace liveCount_e2e.Helper
{
  /// <summary>
  /// Orchestrates the login process for LiveCount E2E tests.
  /// Handles authentication and post-login page waiting logic.
  /// </summary>
  public static class LoginOrchestratorHelper
  {
    /// <summary>
    /// Performs the complete login sequence for a test scenario.
    /// </summary>
    /// <param name="featureContext">SpecFlow feature context</param>
    /// <param name="scenarioContext">SpecFlow scenario context</param>
    /// <param name="webDriverManager">WebDriver manager instance</param>
    /// <param name="outputHelper">Test output helper for logging</param>
    /// <param name="scenarioRegionIndustry">The login ID to use (e.g., LcSelenium)</param>
    /// <param name="projectsPage">ProjectsPage instance for navigation</param>
    /// <param name="waitHelper">WaitHelper instance for synchronization</param>
    /// <param name="spinners">Spinners instance for loading indicators</param>
    public static void PerformLogin(
      FeatureContext featureContext,
      ScenarioContext scenarioContext,
      WebDriverManager webDriverManager,
      ITestOutputHelper outputHelper,
      string scenarioRegionIndustry,
      ProjectsPage projectsPage,
      WaitHelper waitHelper,
      Spinners spinners,
      LiveCountStudioPage liveCountStudioPage
      )
    {
      outputHelper.WriteLine($"Logging in webdriver for: {featureContext.FeatureInfo.Title}");

      // Find the login credentials for the specified region/industry
      var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(
              login => login.RegionIndustryId == scenarioRegionIndustry);

      // Perform the login
      var loginHelper = new LoginHelper(webDriverManager);
      loginHelper.LoginToSite(login.UserName, login.Password);

      bool isLcStudioTest =
          featureContext.FeatureInfo.Tags.Any(t => t.IndexOf("LCStudio", StringComparison.OrdinalIgnoreCase) >= 0) ||
          scenarioContext.ScenarioInfo.Tags.Any(t => t.IndexOf("LCStudio", StringComparison.OrdinalIgnoreCase) >= 0);

      if (isLcStudioTest)
      {
        waitHelper.WaitUntilUrlContains("studio");
      }
      else
      {
        WaitForLandingPage(scenarioContext, projectsPage, waitHelper, spinners);
      }

      // Set the WebDriver as logged in
      webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
    }

    /// <summary>
    /// Waits for the landing page to fully load after login.
    /// Handles scenario-specific navigation (e.g., to Projects page).
    /// </summary>
    /// <param name="scenarioContext">SpecFlow scenario context</param>
    /// <param name="projectsPage">ProjectsPage instance for navigation</param>
    /// <param name="waitHelper">WaitHelper instance for synchronization</param>
    /// <param name="spinners">Spinners instance for loading indicators</param>
    private static void WaitForLandingPage(
      ScenarioContext scenarioContext,
      ProjectsPage projectsPage,
      WaitHelper waitHelper,
      Spinners spinners)
    {
      // Wait until the URL contains the 'all-jobs' path
      waitHelper.WaitUntilUrlContains("all-jobs");

      // Ensure that the spinners are not visible before continuing
      spinners.WaitForBigBlueSpinnerToBeInvisible();
      spinners.WaitForBackgroundSpinnerToBeInvisible();

      // Only perform this if the 'LcProjects' tag is present
      if (scenarioContext.ScenarioInfo.Tags.Contains("LcProjects"))
      {
        // This ensures that the system only goes to the Projects page if it's explicitly required by the scenario tag
        projectsPage.ClickProjectsLink();
        projectsPage.WaitUntilCreateButtonVisible();
      }
    }
  }
}
