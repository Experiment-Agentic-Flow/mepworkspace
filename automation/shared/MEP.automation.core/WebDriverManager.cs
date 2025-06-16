using MEP.automation.core.Configuration;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow.Infrastructure;

namespace MEP.automation.core
{
  public class WebDriverManager
  {
    public string FeatureKey { get; set; }

    public string ActiveDriverKey;
    public static ConcurrentDictionary<string, bool> WebDriverLoginStatus { get; private set; } = new ConcurrentDictionary<string, bool>();

    public static readonly ConcurrentDictionary<string, IWebDriver> WebDriversCache = new ConcurrentDictionary<string, IWebDriver>();

    public IWebDriver WebDriver { get; private set; }

    private IWebDriver chromeDriver;

    private ISpecFlowOutputHelper _specFlowOutputHelper;

    public WebDriverManager(ISpecFlowOutputHelper specFlowOutputHelper)
    {
      _specFlowOutputHelper = specFlowOutputHelper;
    }

    public void SetDriverLoggedIn(string driverKey)
    {
      var featureDriverKey = driverKey;
      if (WebDriverLoginStatus.ContainsKey(featureDriverKey))
      {
        WebDriverLoginStatus[featureDriverKey] = true;
      }
      else
      {
        // shouldn't be possible, all started drivers should have a status of false.
        throw new Exception($"Missing driver for key {driverKey}");
      }
    }

    public void SwitchWebDriver(string driverKey)
    {
      StartWebDriver(driverKey);
    }

    public void StartWebDriver(string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      var featureDriverKey = driverKey;
      var env = ConfigurationHelper.EnvironmentConfiguration;

      if (!WebDriversCache.ContainsKey(featureDriverKey))
      {
        ChromeDriver webDriver = null;
        try
        {
          bool cicd;
          bool.TryParse(Environment.GetEnvironmentVariable("CICD"), out cicd);

          // Only log process counts in CI/CD
          if (cicd)
          {
            try
            {
              var chromeProcessesBefore = System.Diagnostics.Process.GetProcessesByName("chrome").Length;
              var chromeDriverProcessesBefore = System.Diagnostics.Process.GetProcessesByName("chromedriver").Length;
              _specFlowOutputHelper?.WriteLine($"[StartWebDriver] Chrome processes before instantiation: {chromeProcessesBefore}");
              _specFlowOutputHelper?.WriteLine($"[StartWebDriver] ChromeDriver processes before instantiation: {chromeDriverProcessesBefore}");
            }
            catch (Exception ex)
            {
              _specFlowOutputHelper?.WriteLine($"[StartWebDriver][Error] Unable to count Chrome/ChromeDriver processes before instantiation: {ex.Message}");
            }
          }

          if (cicd)
          {
            ChromeOptions options = new ChromeOptions();
            options.AddArguments(
                "--headless=new",
                "--lang=en-US",
                "--no-sandbox",
                "--whitelisted-ips",
                "--disable-extensions",
                "--disable-infobars",
                "--disable-dev-shm-usage",
                "--disable-browser-side-navigation",
                "--disable-gpu",
                "--disable-setuid-sandbox",
                "--ignore-certificate-errors",
                "--remote-debugging-port=9222",
                "--disable-crash-reporter",
                "--disable-background-networking",
                "--disable-software-rasterizer",
                "--enable-logging",
                "--v=3",
                "--log-level=0"
            );
            options.BinaryLocation = "/opt/chrome/chrome";
            string driverPath = "/opt/selenium";
            string driverExecutableFileName = "chromedriver";
            ChromeDriverService service = ChromeDriverService.CreateDefaultService(driverPath, driverExecutableFileName);

            webDriver = new ChromeDriver(service, options);
          }
          else
          {
            ChromeOptions co = new ChromeOptions();
            co.AddArguments("--lang=en-US");
            webDriver = new ChromeDriver(co);
          }

          // Only log process counts in CI/CD
          if (cicd)
          {
            try
            {
              var chromeProcessesAfter = System.Diagnostics.Process.GetProcessesByName("chrome").Length;
              var chromeDriverProcessesAfter = System.Diagnostics.Process.GetProcessesByName("chromedriver").Length;
              _specFlowOutputHelper?.WriteLine($"[StartWebDriver] Chrome processes after instantiation: {chromeProcessesAfter}");
              _specFlowOutputHelper?.WriteLine($"[StartWebDriver] ChromeDriver processes after instantiation: {chromeDriverProcessesAfter}");
            }
            catch (Exception ex)
            {
              _specFlowOutputHelper?.WriteLine($"[StartWebDriver][Error] Unable to count Chrome/ChromeDriver processes after instantiation: {ex.Message}");
            }
          }

          chromeDriver = webDriver;
          webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);

          // Set a page load timeout to avoid indefinite hangs
          webDriver.Manage().Timeouts().PageLoad = TimeSpan.FromSeconds(60);

          WebDriversCache.TryAdd(featureDriverKey, webDriver);

          webDriver.Navigate().GoToUrl(env.BaseUrl + "/login?automation=true");
        }
        catch (Exception ex)
        {
          _specFlowOutputHelper?.WriteLine($"[WebDriverManager] Failed to start WebDriver for key '{featureDriverKey}': {ex}");
          try
          {
            webDriver?.Quit();
            _specFlowOutputHelper?.WriteLine($"[WebDriverManager] Called Quit() for key '{featureDriverKey}' after failure.");
          }
          catch (Exception quitEx)
          {
            _specFlowOutputHelper?.WriteLine($"[WebDriverManager][Error] Exception during Quit() after failure: {quitEx}");
          }
          try
          {
            webDriver?.Dispose();
            _specFlowOutputHelper?.WriteLine($"[WebDriverManager] Called Dispose() for key '{featureDriverKey}' after failure.");
          }
          catch (Exception disposeEx)
          {
            _specFlowOutputHelper?.WriteLine($"[WebDriverManager][Error] Exception during Dispose() after failure: {disposeEx}");
          }
          throw;
        }
      }

      ActiveDriverKey = featureDriverKey;
      if (!WebDriverLoginStatus.ContainsKey(featureDriverKey))
      {
        WebDriverLoginStatus.TryAdd(featureDriverKey, false);
      }

      WebDriver = WebDriversCache.GetValueOrDefault(featureDriverKey);
    }

    public void SetupNetworkLogging()
    {
      NetworkManager manager = new NetworkManager(chromeDriver);
      manager.NetworkResponseReceived += ResponseHandler;
      manager.StartMonitoring();
    }

    private void ResponseHandler(object sender, NetworkResponseReceivedEventArgs e)
    {
      if (e.ResponseUrl.Contains("services.trimbleplatform.ninja"))
      {
        _specFlowOutputHelper.WriteLine($"!!! Http status: {e.ResponseStatusCode} !!! ResponseUrl: {e.ResponseUrl} !!!");
      }
    }

    public bool IsWebDriverLoggedin(string driverKey)
    {
      var isLoggedin = WebDriverLoginStatus.GetValueOrDefault(driverKey);
      return isLoggedin;
    }

    public void ReleaseWebDrivers()
    {
      // Only log process counts in CI/CD
      bool cicd;
      bool.TryParse(Environment.GetEnvironmentVariable("CICD"), out cicd);

      if (cicd)
      {
        try
        {
          var chromeProcesses = System.Diagnostics.Process.GetProcessesByName("chrome");
          var chromeDriverProcesses = System.Diagnostics.Process.GetProcessesByName("chromedriver");
          _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers] Chrome processes before cleanup: {chromeProcesses.Length}");
          _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers] ChromeDriver processes before cleanup: {chromeDriverProcesses.Length}");
        }
        catch (Exception ex)
        {
          _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers][Error] Unable to count Chrome/ChromeDriver processes before cleanup: {ex.Message}");
        }
      }

      _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers] Starting cleanup. Drivers in cache: {WebDriversCache.Count}");

      var driverKeys = WebDriversCache.Keys.ToList();
      foreach (var key in driverKeys)
      {
        IWebDriver webDriver = null;
        try
        {
          if (WebDriversCache.Remove(key, out webDriver))
          {
            _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers] Releasing WebDriver for key: '{key}'");
          }
          else
          {
            _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers][Warning] WebDriver for key '{key}' was not found in cache during removal.");
            continue;
          }
        }
        catch (Exception ex)
        {
          _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers][Error] Exception during cache removal for key '{key}': {ex.Message}");
          continue;
        }

        if (webDriver != null)
        {
          try
          {
            webDriver.Quit();
            _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers] Successfully called Quit() for key: '{key}'");
          }
          catch (Exception ex)
          {
            _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers][Error] Exception during WebDriver.Quit() for key '{key}': {ex.Message}");
          }
          finally
          {
            try
            {
              webDriver.Dispose();
              _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers] Successfully called Dispose() for key: '{key}'");
            }
            catch (Exception ex)
            {
              _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers][Error] Exception during WebDriver.Dispose() for key '{key}': {ex.Message}");
            }
          }
        }
      }

      // Log the number of login statuses before cleanup
      _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers] Cleaning up login status. Entries: {WebDriverLoginStatus.Count}");

      // Snapshot keys for login status as well
      var loginKeys = WebDriverLoginStatus.Keys.ToList();
      foreach (var key in loginKeys)
      {
        bool isLoggedIn;
        if (WebDriverLoginStatus.Remove(key, out isLoggedIn))
        {
          _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers] Removed login status for key: '{key}' (wasLoggedIn: {isLoggedIn})");
        }
        else
        {
          _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers][Warning] Login status for key '{key}' was not found during removal.");
        }
      }

      // Log the number of drivers after cleanup
      _specFlowOutputHelper?.WriteLine($"[ReleaseWebDrivers] Cleanup complete. Drivers in cache: {WebDriversCache.Count}, Login statuses: {WebDriverLoginStatus.Count}");
    }
  }
}
