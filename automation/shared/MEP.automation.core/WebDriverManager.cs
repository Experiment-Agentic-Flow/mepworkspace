using MEP.automation.core.Configuration;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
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
