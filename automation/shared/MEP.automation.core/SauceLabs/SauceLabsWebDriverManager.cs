using MEP.automation.core.Configuration;
using Newtonsoft.Json;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using OpenQA.Selenium.Remote;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace MEP.automation.core.SauceLabs
{
  /// <summary>
  /// Manages WebDriver instances specifically for Sauce Labs remote execution.
  /// Handles remote session initialization, configuration, and Sauce Labs-specific features.
  /// </summary>
  public class SauceLabsWebDriverManager
  {
    private readonly ScenarioContext _scenarioContext;

    public SauceLabsWebDriverManager(ScenarioContext scenarioContext)
    {
      _scenarioContext = scenarioContext;
    }

    /// <summary>
    /// Starts a WebDriver session on Sauce Labs infrastructure.
    /// </summary>

    public void StartSauceLabsSession(WebDriverManager webDriverManager, string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      var config = SauceLabsConfiguration.Instance;

      // Validate that we have credentials for remote execution
      if (!config.IsValidForRemoteExecution())
      {
        throw new Exception(
          "SauceLabs configuration is invalid for remote execution. " +
          "Ensure Username, AccessKey are properly configured in Azure App Config.");
      }

      string username = config.SauceLabs.Username;
      string accessKey = config.SauceLabs.AccessKey;
      string platformName = config.PlatformName;
      string browserVersion = config.BrowserVersion;
      string screenResolution = config.SauceLabs.ScreenResolution;

      // Retrieve environment configuration
      var env = ConfigurationHelper.EnvironmentConfiguration;

      // Configure Chrome-specific capabilities for the remote VM
      var browserOptions = new ChromeOptions();
      browserOptions.PlatformName = platformName;
      browserOptions.BrowserVersion = browserVersion;

      // Configure Sauce Labs specific options (authentication, screen, job identification)
      var sauceOptions = new Dictionary<string, object>();
      string uniqueBuildName = $"LiveCount E2E - {Environment.UserName} - {DateTime.Now:yyyy-MM-dd}";
      sauceOptions.Add("username", username);
      sauceOptions.Add("accessKey", accessKey);
      sauceOptions.Add("screenResolution", screenResolution);
      sauceOptions.Add("build", uniqueBuildName);
      sauceOptions.Add("extendedDebugging", true);

      // Use the scenario title as the job name for easier identification on Sauce Labs dashboard
      string jobName = (_scenarioContext?.ScenarioInfo?.Title != null)
        ? ("LiveCount - " + _scenarioContext.ScenarioInfo.Title)
        : "Unnamed Job";
      sauceOptions.Add("name", jobName);
      browserOptions.AddAdditionalOption("sauce:options", sauceOptions);

      browserOptions.AddArguments(
        "--lang=en-US" // sets locale for consistency
      );

      // Submit the job request and wait for the remote session to be established
      var uri = new Uri("https://ondemand.us-west-1.saucelabs.com:443/wd/hub");
      var webDriver = new RemoteWebDriver(uri, browserOptions);

      // Configure file detection for uploads/downloads in the remote environment
      var allowsFileDetection = (IAllowsFileDetection)webDriver;
      allowsFileDetection.FileDetector = new LocalFileDetector();

      webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);

      // Store the unique driver instance in the ScenarioContext (for global access)
      if (_scenarioContext != null)
      {
        _scenarioContext.Set(webDriver, "WebDriverInstance");
      }

      // Update login status (using driverKey for tracking)
      if (!WebDriverManager.WebDriverLoginStatus.ContainsKey(driverKey))
      {
        WebDriverManager.WebDriverLoginStatus.TryAdd(driverKey, false);
      }

      // Set the WebDriver property on the manager (uses public setter)
      webDriverManager.WebDriver = webDriver;

      // Navigate the remote browser to the application login URL
      string startingUrl = env.BaseUrl;
      if (_scenarioContext != null && _scenarioContext.ScenarioInfo.Tags.Contains("LCStudio"))
      {
        startingUrl = env.LCStudioUrl;
      }
      webDriver.Navigate().GoToUrl(startingUrl + "/login?automation=true");
    }

    /// <summary>
    /// Reports the test result to Sauce Labs dashboard.
    /// Should be called in AfterScenario hook.
    /// </summary>

    public static void ReportResultToSauceLabs(IWebDriver webDriver, bool isPassed, string errorMessage = null)
    {
      if (webDriver is RemoteWebDriver remoteDriver)
      {
        try
        {
          var jsExecutor = (IJavaScriptExecutor)remoteDriver;
          jsExecutor.ExecuteScript($"sauce:job-result={((isPassed ? "passed" : "failed"))}");

          // Attach the error so it's visible in Sauce Labs → DOMO
          if (!isPassed && !string.IsNullOrEmpty(errorMessage))
          {
            var sanitized = errorMessage.Replace("'", "\\'").Replace("\n", " ").Replace("\r", "");
            if (sanitized.Length > 500) sanitized = sanitized.Substring(0, 500);
            jsExecutor.ExecuteScript($"sauce:context=ERROR: {sanitized}");
          }
        }
        catch (Exception)
        {
        }
      }
    }
  }
  }
