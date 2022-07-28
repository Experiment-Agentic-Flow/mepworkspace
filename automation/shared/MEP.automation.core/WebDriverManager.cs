using MEP.automation.core.Configuration;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.core
{
  public class WebDriverManager
  {
    private ChromeDriver _webDriver;
    public string FeatureKey { get; set; }

    public string ActiveDriverKey;
    public static ConcurrentDictionary<string, bool> WebDriverLoginStatus { get; private set; } = new ConcurrentDictionary<string, bool>();

    public static readonly ConcurrentDictionary<string, IWebDriver> WebDrivers = new ConcurrentDictionary<string, IWebDriver>();
    public IWebDriver WebDriver { get; private set; }

    public WebDriverManager()
    {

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
        // sholdn't be possible, all started drivers should have a status of false.
        throw new Exception($"Missing driver for key { driverKey }");
      }
    }
    public void SwitchWebDriver(string driverKey)
    {
      this.StartWebDriver(driverKey);
    }
    public void StartWebDriver(string driverKey)
    {
      var featureDriverKey = driverKey;
      var env = ConfigurationHelper.EnvironmentConfiguration;

      if (!WebDrivers.ContainsKey(featureDriverKey))
      {
        bool isDevOps;
        bool.TryParse(Environment.GetEnvironmentVariable("IsDevOps"), out isDevOps);
        if (isDevOps)
        {
          ChromeOptions options = new ChromeOptions();

          options.AddArguments("headless");
          options.AddArguments("no-sandbox");
          options.AddArguments("--whitelisted-ips");
          options.AddArguments("--disable-extensions");
          options.AddArgument("--disable-gpu");
          options.AddArgument("--disable-setuid-sandbox");
          options.AddArgument("--disable-dev-shm-usage");
          options.BinaryLocation = "/usr/bin/google-chrome";

          string driverPath = "/opt/selenium";
          string driverExecutableFileName = "chromedriver";
          ChromeDriverService service = ChromeDriverService.CreateDefaultService(driverPath, driverExecutableFileName);

          _webDriver = new ChromeDriver(service, options, TimeSpan.FromSeconds(30));
        }
        else
        {
          _webDriver = new ChromeDriver();
          _webDriver.Manage().Window.Size = new System.Drawing.Size(1920, 1080);
        }
        _webDriver.Navigate().GoToUrl(env.BaseUrl + "/?automation=true");
        WebDrivers.TryAdd(featureDriverKey, _webDriver);
      }
      ActiveDriverKey = driverKey;
      if (!WebDriverLoginStatus.ContainsKey(featureDriverKey))
      {
        WebDriverLoginStatus.TryAdd(featureDriverKey, false);
      }

      WebDriver = WebDrivers.GetValueOrDefault(featureDriverKey);
    }
    public bool IsWebDriverLoggedin(string driverKey)
    {
      var isLoggedin = WebDriverLoginStatus.GetValueOrDefault(driverKey);
      return isLoggedin;
    }
    public void ReleaseWebDrivers()
    {
      WebDrivers.Keys.ToList().ForEach(key =>
      {
        IWebDriver webDriver;
        WebDrivers.Remove(key, out webDriver);
        webDriver.Quit();
        webDriver.Dispose();
      });

      WebDriverLoginStatus.Keys.ToList().ForEach(key =>
      {
        bool isLoggedIn;
        WebDriverLoginStatus.Remove(key, out isLoggedIn);
      });
    }
  }
}
