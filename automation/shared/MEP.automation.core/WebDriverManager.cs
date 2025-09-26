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

namespace MEP.automation.core
{
  public class WebDriverManager
  {
    public static readonly ConcurrentDictionary<string, IWebDriver> WebDriversCache = new ConcurrentDictionary<string, IWebDriver>();
    public string ActiveDriverKey;

    private static Dictionary<Thread, IWebDriver> IWebDriverDictionary = new Dictionary<Thread, IWebDriver>();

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
        return IWebDriverDictionary[Thread.CurrentThread];
      }
      private set
      {
        IWebDriverDictionary.Add(Thread.CurrentThread, value);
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
        return IWebDriverDictionary.ContainsKey(Thread.CurrentThread);
      }
    }

    public bool IsWebDriverLoggedin(string driverKey)
    {
      var isLoggedin = WebDriverLoginStatus.GetValueOrDefault(driverKey);
      return isLoggedin;
    }

    public void ReleaseLiveCountWebDrivers()
    {
      Thread currentThread = Thread.CurrentThread;

      // Use the actual static dictionary name
      if (IWebDriverDictionary.TryGetValue(currentThread, out IWebDriver driver))
      {
        try
        {
          // 1. Quit the browser instance
          driver.Quit();
        }
        catch (Exception)
        {
          // Suppress or log exceptions during quit to ensure cleanup continues.
        }
        finally
        {
          // 2. *** CRITICAL STEP: REMOVE THE KEY ***
          // This prevents the "Key already added" error when this thread starts the next test.
          IWebDriverDictionary.Remove(currentThread);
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

    //public void StartWebDriverSauceLabs(string driverKey, int horizontalSize = 1920, int verticalSize = 1080)
    //{
    //  string filePath = "SauceLabs/SauceLabsSettings.json";

    //  string jsonContent = File.ReadAllText(filePath);
    //  ConfigRoot config = JsonConvert.DeserializeObject<ConfigRoot>(jsonContent);

    //  string username = config.RunSettings.SauceLabs.Username;
    //  string accessKey = config.RunSettings.SauceLabs.AccessKey;
    //  string region = config.RunSettings.SauceLabs.Region;
    //  string platformName = config.RunSettings.PlatformName;
    //  string browserVersion = config.RunSettings.BrowserVersion;
    //  string screenResolution = config.RunSettings.SauceLabs.screenResolution;

    //  var featureDriverKey = driverKey;
    //  var env = ConfigurationHelper.EnvironmentConfiguration;

    //  if (!WebDriversCache.ContainsKey(featureDriverKey))
    //  {
    //    var browserOptions = new ChromeOptions();
    //    browserOptions.PlatformName = platformName;
    //    browserOptions.BrowserVersion = browserVersion;
    //    var sauceOptions = new Dictionary<string, object>();
    //    sauceOptions.Add("username", username);
    //    sauceOptions.Add("accessKey", accessKey);
    //    sauceOptions.Add("screenResolution", screenResolution);
    //    sauceOptions.Add("build", "LiveCountTestBuild");
    //    sauceOptions.Add("name", _scenarioContext.ScenarioInfo.Title);
    //    browserOptions.AddAdditionalOption("sauce:options", sauceOptions);

    //    browserOptions.AddArguments(
    //      "--lang=en-US" // to set the region to US region for dev/stg run
    //    );

    //    var uri = new Uri("https://ondemand.us-west-1.saucelabs.com:443/wd/hub");
    //    var webDriver = new RemoteWebDriver(uri, browserOptions);

    //    var allowsFileDetection = (IAllowsFileDetection)webDriver;
    //    allowsFileDetection.FileDetector = new LocalFileDetector();

    //    // setting this to a private gloabl variable to be used outside this method to log API calls
    //    chromeDriver = webDriver;

    //    webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);

    //    WebDriversCache.TryAdd(featureDriverKey, webDriver);

    //    webDriver.Navigate().GoToUrl(env.BaseUrl + "/login?automation=true");
    //  }

    //  ActiveDriverKey = featureDriverKey;
    //  if (!WebDriverLoginStatus.ContainsKey(featureDriverKey))
    //  {
    //    WebDriverLoginStatus.TryAdd(featureDriverKey, false);
    //  }

    //  WebDriver = WebDriversCache.GetValueOrDefault(featureDriverKey);
    //}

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
      sauceOptions.Add("build", "LiveCountTestBuild");
      // Ensure the job name is unique per test run
      sauceOptions.Add("name", "dog");//_scenarioContext.ScenarioInfo.Title);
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
  }
}
