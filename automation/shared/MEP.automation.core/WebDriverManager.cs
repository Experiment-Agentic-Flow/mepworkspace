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
    public string FeatureKey { get; set; }

    public string ActiveDriverKey;
    public static ConcurrentDictionary<string, bool> WebDriverLoginStatus { get; private set; } = new ConcurrentDictionary<string, bool>();

    public static readonly ConcurrentDictionary<string, IWebDriver> WebDrivers = new ConcurrentDictionary<string, IWebDriver>();
    public IWebDriver WebDriver { get; set; }
    public WebDriverManager()
    {

    }
    public void SetDriverLoggedIn(string featureKey, string driverKey)
    {
      var featureDriverKey = featureKey + driverKey;
      if (WebDriverLoginStatus.ContainsKey(featureDriverKey))
      {
        WebDriverLoginStatus[featureDriverKey] = true;
      }
      else
      {
        // sholdn't be possible, all started drivers should have a status of false.
        throw new Exception($"Missing driver for { featureKey } with key { driverKey }");
      }
    }
    public void SwitchWebDriver(string driverKey)
    {
      this.StartWebDriver(this.FeatureKey, driverKey);
    }
    public void StartWebDriver(string featureKey, string driverKey)
    {
      var featureDriverKey = featureKey + driverKey;
      var env = ConfigurationHelper.EnvironmentConfiguration;
      if (!WebDrivers.ContainsKey(featureDriverKey))
      {
        var webDriver = new ChromeDriver();
        webDriver.Manage().Window.Size = new System.Drawing.Size(1920, 1080);
        //webDriver.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(300);
        webDriver.Navigate().GoToUrl(env.BaseUrl + "/?automation=true");
        WebDrivers.TryAdd(featureDriverKey, webDriver);
      }
      ActiveDriverKey = driverKey;
      FeatureKey = featureKey;
      if (!WebDriverLoginStatus.ContainsKey(featureDriverKey))
      {
        WebDriverLoginStatus.TryAdd(featureDriverKey, false);
      }

      WebDriver = WebDrivers.GetValueOrDefault(featureDriverKey);
    }
    public bool IsWebDriverLoggedin(string featureKey, string driverKey)
    {
      var isLoggedin = WebDriverLoginStatus.GetValueOrDefault(featureKey + driverKey);
      return isLoggedin;
    }
    public void ReleaseWebDrivers(string featureKey)
    {
      WebDrivers.Keys.ToList().ForEach(key =>
      {
        if (key.StartsWith(featureKey))
        {
          IWebDriver webDriver;
          WebDrivers.Remove(key, out webDriver);
          webDriver.Quit();
          webDriver.Dispose();
        }
      });

      WebDriverLoginStatus.Keys.ToList().ForEach(key =>
      {
        if (key.StartsWith(featureKey))
        {
          bool isLoggedIn;
          WebDriverLoginStatus.Remove(featureKey, out isLoggedIn);
        }
      });
    }
  }
}
