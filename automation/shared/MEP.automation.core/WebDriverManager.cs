using MEP.automation.core.Configuration;
using Newtonsoft.Json;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using OpenQA.Selenium.Remote;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit.Abstractions;

namespace MEP.automation.core
{
  public class WebDriverManager
  {
    public static readonly ConcurrentDictionary<string, IWebDriver> WebDriversCache = new ConcurrentDictionary<string, IWebDriver>();
    public string ActiveDriverKey;

    //private static Dictionary<Thread, IWebDriver> IWebDriverDictionary = new Dictionary<Thread, IWebDriver>();

    //private IWebDriver chromeDriver;
    private readonly System.Threading.ThreadLocal<IWebDriver> _threadSafeDriver = new System.Threading.ThreadLocal<IWebDriver>();

    private ScenarioContext _scenarioContext;

    private ISpecFlowOutputHelper _specFlowOutputHelper;

    public WebDriverManager()
    { }

    public WebDriverManager(ISpecFlowOutputHelper specFlowOutputHelper, ScenarioContext scenarioContext)
    {
      _specFlowOutputHelper = specFlowOutputHelper;
      //ScenarioContextDictionary.Add(Thread.CurrentThread, scenarioContext);
      _scenarioContext = scenarioContext;
   
    }

    public static ConcurrentDictionary<string, bool> WebDriverLoginStatus { get; private set; } = new ConcurrentDictionary<string, bool>();

    public string FeatureKey { get; set; }

    public IWebDriver WebDriver
    {
      get
      {
        // Must be null-tolerant for BasePageModel compatibility
        if (_threadSafeDriver.Value == null)
        {
          return null;
        }
        return _threadSafeDriver.Value;
      }
      private set
      {
        _threadSafeDriver.Value = value;
      }
    }

    private IWebDriver chromeDriver
    {
      get => _threadSafeDriver.Value;
      set => _threadSafeDriver.Value = value;
    }

    private bool IsDriverActiveForCurrentThread
    {
      get
      {
        return _threadSafeDriver.Value != null;
      }
    }

    public bool IsWebDriverLoggedin(string driverKey)
    {
      var isLoggedin = WebDriverLoginStatus.GetValueOrDefault(driverKey);
      return isLoggedin;
    }

    public void ReleaseLiveCountWebDrivers()
    {
      // Use the thread-safe field to check if a driver exists for the current thread.
      if (_threadSafeDriver.Value != null)
      {
        try
        {
          // 1. Quit the browser instance
          _threadSafeDriver.Value.Quit();
        }
        catch (Exception)
        {
          // Suppress or log exceptions during quit to ensure cleanup continues.
        }
        finally
        {
          // 2. CRITICAL STEP: Clear the thread-local state.
          // This marks the thread as "free" and prevents the next test on this thread 
          // from trying to use a closed driver or from failing the null check.
          _threadSafeDriver.Value = null;
        }
      }
    }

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

    public void SetupNetworkLogging()
    {
      NetworkManager manager = new NetworkManager(chromeDriver);
      manager.NetworkResponseReceived += ResponseHandler;
      manager.StartMonitoring();
    }

    public void StartLocalLiveCountWebDriver(string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      var env = ConfigurationHelper.EnvironmentConfiguration;

      bool cicd;
      bool.TryParse(Environment.GetEnvironmentVariable("CICD"), out cicd);
      ChromeDriver webDriver;

      // --- Driver Initialization Logic (Copied from StartWebDriver) ---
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

      // THREAD-SAFE ASSIGNMENT: This uses the compatibility property set in Step 1.
      chromeDriver = webDriver;

      webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);
      webDriver.Navigate().GoToUrl(env.BaseUrl + "/login?automation=true");

      if (!WebDriverLoginStatus.ContainsKey(driverKey))
      {
        WebDriverLoginStatus.TryAdd(driverKey, false);
      }
      WebDriver = chromeDriver;
    }

    public void StartWebDriver(string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      var featureDriverKey = driverKey;
      var env = ConfigurationHelper.EnvironmentConfiguration;

      if (!WebDriversCache.ContainsKey(featureDriverKey))
      {
        bool cicd;
        bool.TryParse(Environment.GetEnvironmentVariable("CICD"), out cicd);
        ChromeDriver webDriver;
        // if cicd variable is true set the chrome options for running inside a docker container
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
            "--lang=en-US" // to set the region to US region for dev/stg run
          );
          webDriver = new ChromeDriver(co);
        }

        // setting this to a private gloabl variable to be used outside this method to log API calls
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

      WebDriver = WebDriversCache.GetValueOrDefault(featureDriverKey);
    }

    public void StartWebDriverSauceLabs(string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    {
      // 1. Load Configuration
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

      // 2. Configure Capabilities
      var browserOptions = new ChromeOptions();
      browserOptions.PlatformName = platformName;
      browserOptions.BrowserVersion = browserVersion;

      var sauceOptions = new Dictionary<string, object>();
      sauceOptions.Add("username", username);
      sauceOptions.Add("accessKey", accessKey);
      sauceOptions.Add("screenResolution", screenResolution);
      sauceOptions.Add("build", "LiveCountFullSuiteTestC");
      // Ensure the job name is unique per test run
      //sauceOptions.Add("name", _scenarioContext.ScenarioInfo.Title);
      string jobName = (_scenarioContext?.ScenarioInfo?.Title) ?? "Unnamed Job";
      sauceOptions.Add("name", jobName);
      browserOptions.AddAdditionalOption("sauce:options", sauceOptions);

      browserOptions.AddArguments(
          "--lang=en-US" // to set the region to US region for dev/stg run
      );

      // 3. Create Unique RemoteWebDriver Session : A new session is created for every parallel test.
      var uri = new Uri("https://ondemand.us-west-1.saucelabs.com:443/wd/hub");
      var webDriver = new RemoteWebDriver(uri, browserOptions);

      // 4. Configure Local Driver Settings
      var allowsFileDetection = (IAllowsFileDetection)webDriver;
      allowsFileDetection.FileDetector = new LocalFileDetector();

      // 🚀 THREAD-SAFE ASSIGNMENT: This writes the driver to the current thread's storage.
      // 'chromeDriver' is now the compatibility property, not the unsafe field.

      //chromeDriver = webDriver;

      webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);

      // 5. Store and Navigate

      // Store the unique driver instance in the ScenarioContext (Good SpecFlow practice)
      _scenarioContext.Set(webDriver, "WebDriverInstance");

      // 6. Update Login Status (using driverKey for tracking)
      if (!WebDriverLoginStatus.ContainsKey(driverKey))
      {
        WebDriverLoginStatus.TryAdd(driverKey, false);
      }

      // Set the public WebDriver property from the thread-safe source
      // 'chromeDriver' getter now returns the driver unique to the current thread.

      //WebDriver = chromeDriver;
      WebDriver = webDriver;

      // Navigate to the starting URL
      webDriver.Navigate().GoToUrl(env.BaseUrl + "/login?automation=true");
    }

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

    private void ResponseHandler(object sender, NetworkResponseReceivedEventArgs e)
    {
      if (e.ResponseUrl.Contains("services.trimbleplatform.ninja"))
      {
        _specFlowOutputHelper.WriteLine($"!!! Http status: {e.ResponseStatusCode} !!! ResponseUrl: {e.ResponseUrl} !!!");
      }
    }

    private readonly System.Threading.ThreadLocal<string> _threadLoginId = new System.Threading.ThreadLocal<string>();

    // --- NEW PUBLIC PROPERTY: Used by your Login/Test Helper classes to get the ID ---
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

    // --- UNIFIED START METHOD ---
    public void StartSessionAndAcquireLogin(ScenarioContext scenarioContext, ITestOutputHelper outputHelper)
    {
      string executionType = ConfigurationHelper.GetExecutionType();
      string acquiredId;
      string sessionId = Guid.NewGuid().ToString();

      if (executionType.Equals("remote"))
      {
        // 1. REMOTE (PARALLEL) ACQUISITION
        acquiredId = ParallelLoginManager.AcquireLoginForSession(sessionId);
        scenarioContext.ScenarioContainer.RegisterInstanceAs(sessionId, "UniqueSessionId");
        outputHelper.WriteLine($"[REMOTE/PARALLEL] Acquired unique login: {acquiredId}");

        // 2. START SAUCE LABS DRIVER using the acquired ID
        StartWebDriverSauceLabs(acquiredId);
      }
      else
      {
        // 1. LOCAL ACQUISITION (Bypasses resource manager)
        acquiredId = ParallelLoginManager.GetLocalLoginId(); // "LcSelenium"
        outputHelper.WriteLine($"[LOCAL/SEQUENTIAL] Using default login: {acquiredId}");

        // 2. START LOCAL DRIVER using the default ID
        StartLocalLiveCountWebDriver(acquiredId);
      }

      // 3. STORE THE LOGIN ID for retrieval by login/test helpers
      _threadLoginId.Value = acquiredId;

      // NOTE: Ensure your StartWebDriverSauceLabs and StartLocalLiveCountWebDriver 
      // methods accept and use the acquiredId parameter instead of hardcoding the user.
    }
  }
}
