using MEP.automation.core.Configuration;
using Newtonsoft.Json;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using OpenQA.Selenium.Remote;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;

namespace MEP.automation.core
{
  public class WebDriverManager
  {
    // Cache for WebDriver instances (used for local/sequential reuse).
    public static readonly ConcurrentDictionary<string, IWebDriver> WebDriversCache = new ConcurrentDictionary<string, IWebDriver>();
    public string ActiveDriverKey;

    // **CORE THREAD SAFETY:** Stores the unique WebDriver instance for the current thread/test.
    // This ensures parallel tests running on different threads do not share drivers.
    private readonly System.Threading.ThreadLocal<IWebDriver> _threadSafeDriver = new System.Threading.ThreadLocal<IWebDriver>();

    // Injected dependencies used across multiple methods.
    private ScenarioContext _scenarioContext;
    private ISpecFlowOutputHelper _specFlowOutputHelper;

    public WebDriverManager()
    { }

    // Constructor for Dependency Injection (DI)
    public WebDriverManager(ISpecFlowOutputHelper specFlowOutputHelper, ScenarioContext scenarioContext)
    {
      _specFlowOutputHelper = specFlowOutputHelper;
      _scenarioContext = scenarioContext;
    }

    // Tracks which login has authenticated (used primarily for sequential skip-login optimization).
    public static ConcurrentDictionary<string, bool> WebDriverLoginStatus { get; private set; } = new ConcurrentDictionary<string, bool>();

    public string FeatureKey { get; set; }

    // Public access point to the thread-safe driver. Used by all Page Objects.
    // **Role in Parallel:** Ensures the correct driver instance is accessed by the thread.
    public IWebDriver WebDriver
    {
      get
      {
        // Returns null if the driver has not yet been initialized (tolerates early DI calls).
        if (_threadSafeDriver.Value == null)
        {
          return null;
        }
        return _threadSafeDriver.Value;
      }
      private set
      {
        // Assigns the WebDriver to the current thread's storage.
        _threadSafeDriver.Value = value;
      }
    }

    // Internal alias used by some legacy methods (e.g., SetupNetworkLogging).
    private IWebDriver chromeDriver
    {
      get => _threadSafeDriver.Value;
      set => _threadSafeDriver.Value = value;
    }

    // Checks if the current thread has an active driver instance.
    private bool IsDriverActiveForCurrentThread
    {
      get
      {
        return _threadSafeDriver.Value != null;
      }
    }

    // Checks login status (used primarily for local/sequential skip-login optimization).
    public bool IsWebDriverLoggedin(string driverKey)
    {
      var isLoggedin = WebDriverLoginStatus.GetValueOrDefault(driverKey);
      return isLoggedin;
    }

    // **CRITICAL CLEANUP:** Quits the browser instance associated with the current thread.
    // **Role in Parallel:** Clears the thread's driver reference, allowing reuse.
    public void ReleaseLiveCountWebDrivers()
    {
      if (_threadSafeDriver.Value != null)
      {
        try
        {
          // Closes the remote browser.
          _threadSafeDriver.Value.Quit();
        }
        catch (Exception)
        {
          // Suppresses exceptions during teardown (e.g., session already closed).
        }
        finally
        {
          // Clears the thread's reference to the driver, making the thread available for reuse.
          _threadSafeDriver.Value = null;
        }
      }
    }

    // Releases all drivers from the cache (used for bulk cleanup, less relevant to parallel).
    public void ReleaseWebDrivers()
    {
      foreach (var key in WebDriversCache.Keys)
      {
        if (WebDriversCache.Remove(key, out IWebDriver webDriver))
        {
          webDriver.Quit();
          webDriver.Dispose();
        }
      }

      foreach (var key in WebDriverLoginStatus.Keys)
      {
        bool isLoggedIn;
        WebDriverLoginStatus.Remove(key, out isLoggedIn);
      }
    }

    // Updates the status after a successful login.
    public void SetDriverLoggedIn(string driverKey)
    {
      var featureDriverKey = driverKey;
      if (WebDriverLoginStatus.ContainsKey(featureDriverKey))
      {
        WebDriverLoginStatus[featureDriverKey] = true;
      }
      else
      {
        throw new Exception($"Missing driver for key {driverKey}");
      }
    }

    // Sets up API logging (dependent on internal 'chromeDriver' property).
    public void SetupNetworkLogging()
    {
      if (_specFlowOutputHelper == null || chromeDriver == null)  
      {
        return;
      }
      NetworkManager manager = new NetworkManager(chromeDriver);
      manager.NetworkResponseReceived += ResponseHandler;
      manager.StartMonitoring();
    }

    // Starts a standard local (sequential) browser session for LiveCount.
    public void StartLocalLiveCountWebDriver(string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      var env = ConfigurationHelper.EnvironmentConfiguration;

      bool cicd;
      bool.TryParse(Environment.GetEnvironmentVariable("CICD"), out cicd);
      ChromeDriver webDriver;

      // Checks environment variables to determine if running in a headless container (CI/CD).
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

      // Assigns the created driver to the private alias and the public thread-safe property.
      chromeDriver = webDriver;

      webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);
      webDriver.Navigate().GoToUrl(env.BaseUrl + "/login?automation=true");

      if (!WebDriverLoginStatus.ContainsKey(driverKey))
      {
        WebDriverLoginStatus.TryAdd(driverKey, false);
      }
      WebDriver = chromeDriver;
    }

    // Starts local or CI browser (less relevant for Sauce Labs parallel execution).
    public void StartWebDriver(string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      var featureDriverKey = driverKey;
      var env = ConfigurationHelper.EnvironmentConfiguration;

      // Checks cache for an existing driver session (for reuse).
      if (!WebDriversCache.ContainsKey(featureDriverKey))
      {
        bool cicd;
        bool.TryParse(Environment.GetEnvironmentVariable("CICD"), out cicd);
        ChromeDriver webDriver;

        if (cicd)
        {
          ChromeOptions options = new ChromeOptions();

          options.AddArguments(
           "--headless=new",
           "--lang=en-US",// to set the region to US for ci-cd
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

          co.AddArguments(
           "--lang=en-US" // sets locale for consistency
               );
          webDriver = new ChromeDriver(co);
        }

        // Stores the driver instance locally (used primarily for network logging).
        chromeDriver = webDriver;

        webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);

        WebDriversCache.TryAdd(featureDriverKey, webDriver);

        webDriver.Navigate().GoToUrl(env.BaseUrl + "/login?automation=true");
      }

      ActiveDriverKey = featureDriverKey;
      if (!WebDriverLoginStatus.ContainsKey(featureDriverKey))
      {
        WebDriverLoginStatus.TryAdd(featureDriverKey, false);
      }

      // Assigns the cached or new driver instance to the current thread.
      WebDriver = WebDriversCache.GetValueOrDefault(featureDriverKey);
    }

    // **CORE PARALLEL START:** Initiates a session on the remote Sauce Labs infrastructure.
    public void StartWebDriverSauceLabs(string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      // Loads Sauce Labs authentication and configuration settings.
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

      // Configures Chrome-specific capabilities for the remote VM.
      var browserOptions = new ChromeOptions();
      browserOptions.PlatformName = platformName;
      browserOptions.BrowserVersion = browserVersion;

      // Configures Sauce Labs specific options (authentication, screen, job identification).
      var sauceOptions = new Dictionary<string, object>();
      sauceOptions.Add("username", username);
      sauceOptions.Add("accessKey", accessKey);
      sauceOptions.Add("screenResolution", screenResolution);
      sauceOptions.Add("build", "LiveCount E2E Full");

      // Uses the scenario title as the job name for easier identification on Sauce Labs dashboard.
      string jobName = (_scenarioContext?.ScenarioInfo?.Title != null) ? ("LiveCount - " + _scenarioContext.ScenarioInfo.Title) : "Unnamed Job";
      sauceOptions.Add("name", jobName);
      browserOptions.AddAdditionalOption("sauce:options", sauceOptions);

      browserOptions.AddArguments(
        "--lang=en-US" // sets locale for consistency
         );

      // Submits the job request and waits for the remote session to be established.
      var uri = new Uri("https://ondemand.us-west-1.saucelabs.com:443/wd/hub");
      var webDriver = new RemoteWebDriver(uri, browserOptions);

      // Configures file detection for uploads/downloads in the remote environment.
      var allowsFileDetection = (IAllowsFileDetection)webDriver;
      allowsFileDetection.FileDetector = new LocalFileDetector();


      webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);

      // 5. Store and Navigate

      // Stores the unique driver instance in the ScenarioContext (for global access).
      if (_scenarioContext != null)
      {
        _scenarioContext.Set(webDriver, "WebDriverInstance");
      }

      // 6. Update Login Status (using driverKey for tracking)
      if (!WebDriverLoginStatus.ContainsKey(driverKey))
      {
        WebDriverLoginStatus.TryAdd(driverKey, false);
      }

      // **THREAD SYNCHRONIZATION:** Sets the acquired RemoteWebDriver to the current thread's storage.
      WebDriver = webDriver;

      // Navigates the remote browser to the application login URL.
      webDriver.Navigate().GoToUrl(env.BaseUrl + "/login?automation=true");
    }

    // Placeholder method to switch drivers (used for multi-browser/multi-window testing).
    public void SwitchWebDriver(string driverKey)
    {
      ActiveDriverKey = driverKey;

      // Check if the current thread already has a driver started/registered.
      if (!IsDriverActiveForCurrentThread)
      {
        // Only call StartWebDriver (which creates the driver) if one does NOT exist.
        StartWebDriver(driverKey);
      }
    }

    // Handler for network logging events (used by SetupNetworkLogging).
    private void ResponseHandler(object sender, NetworkResponseReceivedEventArgs e)
    {
      if (_specFlowOutputHelper != null && e.ResponseUrl.Contains("services.trimbleplatform.ninja"))  // ← NULL CHECK ADDED
      {
        _specFlowOutputHelper.WriteLine($"!!! Http status: {e.ResponseStatusCode} !!! ResponseUrl: {e.ResponseUrl} !!!");
      }
    }

    // Stores the unique login ID for the current thread (used by the AcquireLogin resource).
    private readonly System.Threading.ThreadLocal<string> _threadLoginId = new System.Threading.ThreadLocal<string>();

    // Public access to the unique login ID for the current thread.
    public string CurrentThreadLoginId
    {
      get
      {
        if (_threadLoginId.Value == null)
        {
          throw new InvalidOperationException("CurrentThreadLoginId accessed before the driver was started.");
        }
        return _threadLoginId.Value;
      }
    }
  }
}
