using MEP.automation.core;
using MEP.automation.core.Configuration;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using System;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Helper
{
  /// <summary>
  /// Manages WebDriver instances specifically for LiveCount local execution.
  /// Handles local Chrome initialization and LiveCount-specific driver management.
  /// </summary>
  public class LiveCountWebDriverManager
  {
    private readonly WebDriverManager _webDriverManager;
    private readonly ScenarioContext _scenarioContext;

    public LiveCountWebDriverManager(WebDriverManager webDriverManager, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      _scenarioContext = scenarioContext;
    }

    // Expose WebDriver property to match WebDriverManager interface
    public IWebDriver WebDriver
    {
      get => _webDriverManager.WebDriver;
      set => _webDriverManager.WebDriver = value;
    }

    // Expose ActiveDriverKey
    public string ActiveDriverKey
    {
      get => _webDriverManager.ActiveDriverKey;
      set => _webDriverManager.ActiveDriverKey = value;
    }

    /// <summary>
    /// Prevents SwitchWebDriver from creating duplicate Chrome instances.
    /// The base implementation always calls StartWebDriver, which creates a new browser.
    /// This override checks if a driver already exists before creating a new one.
    /// </summary>
    public new void SwitchWebDriver(string driverKey)
    {
      // If WebDriver is already set and active, don't create a new one
      if (this.WebDriver != null)
      {
        // Just update the ActiveDriverKey without creating a new driver
        this.ActiveDriverKey = driverKey;
        return;
      }

      // Only call base.StartWebDriver if no driver exists
      _webDriverManager.StartWebDriver(driverKey);
    }

    /// <summary>
    /// Starts a local Chrome browser session for LiveCount testing.
    /// Configures for both local development and CI/CD environments.
    /// </summary>
    /// <param name="driverKey">Unique identifier for this driver session (typically login ID)</param>
    /// <param name="horizontalSize">Browser window width (default: 1920)</param>
    /// <param name="verticalSize">Browser window height (default: 1080)</param>
    public void StartLocalLiveCountSession(string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      var env = ConfigurationHelper.EnvironmentConfiguration;

      bool cicd;
      bool.TryParse(Environment.GetEnvironmentVariable("CICD"), out cicd);
      ChromeDriver webDriver;

      // Check environment variables to determine if running in a headless container (CI/CD)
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
          "--v=1",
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

      webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);
      string startingUrl = env.BaseUrl;
      if (_scenarioContext != null && _scenarioContext.ScenarioInfo.Tags.Contains("LCStudio"))
      {
        startingUrl = env.LCStudioUrl;
      }

      webDriver.Navigate().GoToUrl(startingUrl + "/login?automation=true");

      if (!WebDriverManager.WebDriverLoginStatus.ContainsKey(driverKey))
      {
        WebDriverManager.WebDriverLoginStatus.TryAdd(driverKey, false);
      }

      // Set the WebDriver property
      this.WebDriver = webDriver;
    }

    /// <summary>
    /// Releases the WebDriver instance for the current thread.
    /// Critical for cleanup and allowing thread reuse in parallel scenarios.
    /// </summary>
    public void ReleaseLiveCountSession()
    {
      if (this.WebDriver != null)
      {
        try
        {
          // Close the browser
          this.WebDriver.Quit();
        }
        catch (Exception)
        {
          // Suppress exceptions during teardown (e.g., session already closed)
        }
        finally
        {
          // Clear the WebDriver reference
          this.WebDriver = null;
        }
      }
    }
  }
}
