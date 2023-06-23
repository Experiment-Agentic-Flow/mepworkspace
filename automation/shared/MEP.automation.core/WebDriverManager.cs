using MEP.automation.core.Configuration;

using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;

using MEP.automation.core.Values;


namespace MEP.automation.core
{
  public class WebDriverManager
  {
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
        // shouldn't be possible, all started drivers should have a status of false.
        throw new Exception($"Missing driver for key { driverKey }");
      }
    }
    public void SwitchWebDriver(string driverKey)
    {
      this.StartWebDriver(driverKey);
    }
    public void StartWebDriver(string driverKey, int horizontalSize= 1920, int verticalSize= 1080)
    {
      ChromeDriver webDriver;
      var featureDriverKey = driverKey;
      var env = ConfigurationHelper.EnvironmentConfiguration;

      if (!WebDrivers.ContainsKey(featureDriverKey))
      {
        bool cicd;
        bool.TryParse(Environment.GetEnvironmentVariable("CICD"), out cicd);
        // if cicd variable is true set the chrome options for running inside a docker container
        if (cicd)
        {
          ChromeOptions options = new ChromeOptions();

          options.AddArguments(
            "--headless",
             "--lang=en-US",// to set the region to US for ci-cd
            "--no-sandbox",
            "--whitelisted-ips",
            "--disable-extensions",
            "--disable-infobars",
            "--disable-dev-shm-usage",
            "--disable-browser-side-navigation",
            "--disable-gpu",
            "--disable-setuid-sandbox",
            "--ignore-certificate-errors");
          options.BinaryLocation = "/usr/bin/google-chrome";

          string driverPath = "/opt/selenium";
          string driverExecutableFileName = "chromedriver";
          ChromeDriverService service = ChromeDriverService.CreateDefaultService(driverPath, driverExecutableFileName);

          webDriver = new ChromeDriver(service, options);
          webDriver.Manage().Window.Size = new System.Drawing.Size(horizontalSize, verticalSize);   
        }
        else
        {

          ChromeOptions co = new();

          co.AddArguments(

            "--lang=en-US" // to set the region to US region for dev/stg run
          );
          webDriver = new ChromeDriver(ChromeDriverService.CreateDefaultService(), co, TimeSpan.FromSeconds(Times.THIRTY_SECONDS));
          webDriver.Manage().Window.Size = new Size(horizontalSize, verticalSize);
          webDriver.Manage().Timeouts().PageLoad.Add(TimeSpan.FromSeconds(Times.THIRTY_SECONDS));
        }
        webDriver.Navigate().GoToUrl(env.BaseUrl + "/?automation=true");
        WebDrivers.TryAdd(featureDriverKey, webDriver);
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
