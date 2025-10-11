using MEP.automation.core.Configuration;
using Newtonsoft.Json;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using OpenQA.Selenium.Remote;
using System;
using System.Collections.Generic;
using System.IO;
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
    /// <param name="webDriverManager">The WebDriverManager instance to configure</param>
    /// <param name="driverKey">Unique identifier for this driver session (typically login ID)</param>
    /// <param name="horizontalSize">Browser window width (default: 1920)</param>
    /// <param name="verticalSize">Browser window height (default: 1080)</param>
    public void StartSauceLabsSession(WebDriverManager webDriverManager, string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      // Load Sauce Labs authentication and configuration settings
      string filePath = "SauceLabs/SauceLabsSettings.json";
      string jsonContent = File.ReadAllText(filePath);
      ConfigRoot config = JsonConvert.DeserializeObject<ConfigRoot>(jsonContent);

      string username = config.RunSettings.SauceLabs.Username;
      string accessKey = config.RunSettings.SauceLabs.AccessKey;
      string platformName = config.RunSettings.PlatformName;
      string browserVersion = config.RunSettings.BrowserVersion;
      string screenResolution = config.RunSettings.SauceLabs.screenResolution;

      // Retrieve environment configuration
      var env = ConfigurationHelper.EnvironmentConfiguration;

      // Configure Chrome-specific capabilities for the remote VM
      var browserOptions = new ChromeOptions();
      browserOptions.PlatformName = platformName;
      browserOptions.BrowserVersion = browserVersion;

      // Configure Sauce Labs specific options (authentication, screen, job identification)
      var sauceOptions = new Dictionary<string, object>();
      sauceOptions.Add("username", username);
      sauceOptions.Add("accessKey", accessKey);
      sauceOptions.Add("screenResolution", screenResolution);
      sauceOptions.Add("build", "LiveCount E2E STG No 3dQTO");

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
      webDriver.Navigate().GoToUrl(env.BaseUrl + "/login?automation=true");
    }

    /// <summary>
    /// Reports the test result to Sauce Labs dashboard.
    /// Should be called in AfterScenario hook.
    /// </summary>
    /// <param name="webDriver">The RemoteWebDriver instance</param>
    /// <param name="isPassed">True if test passed, false otherwise</param>
    public static void ReportResultToSauceLabs(IWebDriver webDriver, bool isPassed)
    {
      if (webDriver is RemoteWebDriver remoteDriver)
      {
        try
        {
          var jsExecutor = (IJavaScriptExecutor)remoteDriver;
          jsExecutor.ExecuteScript($"sauce:job-result={((isPassed ? "passed" : "failed"))}");
        }
        catch (Exception)
        {
          // Suppress exceptions during result reporting
          // This is non-critical and should not fail the test
        }
      }
    }
  }
}
