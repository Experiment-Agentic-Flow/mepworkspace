using MEP.automation.core.Configuration;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;

namespace MEP.automation.core
{

  public class WebDriverManager
  {
    // Cache for WebDriver instances (used for local/sequential reuse)
    public static readonly ConcurrentDictionary<string, IWebDriver> WebDriversCache = new ConcurrentDictionary<string, IWebDriver>();
    public string ActiveDriverKey;

    // **CORE THREAD SAFETY:** Stores the unique WebDriver instance for the current thread/test
    private readonly System.Threading.ThreadLocal<IWebDriver> _threadSafeDriver = new System.Threading.ThreadLocal<IWebDriver>();

    // Injected dependencies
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

    // Tracks which login has authenticated
    public static ConcurrentDictionary<string, bool> WebDriverLoginStatus { get; private set; } = new ConcurrentDictionary<string, bool>();

    public string FeatureKey { get; set; }

    // Public access point to the thread-safe driver
    public IWebDriver WebDriver
    {
      get
      {
        // Returns null if the driver has not yet been initialized
        if (_threadSafeDriver.Value == null)
        {
          return null;
        }
        return _threadSafeDriver.Value;
      }
      set
      {
        // Assigns the WebDriver to the current thread's storage
        _threadSafeDriver.Value = value;
      }
    }

    private IWebDriver chromeDriver
    {
      get => _threadSafeDriver.Value;
      set => _threadSafeDriver.Value = value;
    }

    // Checks if the current thread has an active driver instance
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
           "--lang=en-US"  // to set the region to US region for dev/stg run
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

    public void SwitchWebDriver(string driverKey)
    {
      ActiveDriverKey = driverKey;

      // Check if the current thread already has a driver started/registered
      if (!IsDriverActiveForCurrentThread)
      {
        // Only call StartWebDriver (which creates the driver) if one does NOT exist
        StartWebDriver(driverKey);
      }
    }

    private void ResponseHandler(object sender, NetworkResponseReceivedEventArgs e)
    {
      if (_specFlowOutputHelper != null && e.ResponseUrl.Contains("services.trimbleplatform.ninja"))
      {
        _specFlowOutputHelper.WriteLine($"!!! Http status: {e.ResponseStatusCode} !!! ResponseUrl: {e.ResponseUrl} !!!");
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
  }
}
