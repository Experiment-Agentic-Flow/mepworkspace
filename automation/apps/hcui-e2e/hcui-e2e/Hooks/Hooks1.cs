using System;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using hcui_e2e.Configuration;
using TechTalk.SpecFlow;
using MEP.automation.authentication.Helper;

namespace hcui_e2e.Hooks
{
  [Binding]
  public sealed class Hooks1
  {
    public static IWebDriver WebDriverUSMech { get; set; }
    public static IWebDriver WebDriverCAMech { get; set; }
    public static IWebDriver WebDriverUSElec { get; set; }
    public static IWebDriver WebDriverCAElec { get; set; }
    public static IWebDriver WebDriverUKMech { get; set; }
    public static IWebDriver WebDriverCHMech { get; set; }
    public static IWebDriver WebDriverUKElec { get; set; }
    public static IWebDriver WebDriverCHElec { get; set; }

    public readonly FeatureContext _featureContext;

    public Hooks1(FeatureContext featureContext) => _featureContext = featureContext;

    public static EnvironmentConfiguration EnvironmentConfigSettings
    {
      get
      {
        return ConfigurationHelper.EnvironmentConfiguration;
      }
    }

    // USMech
    [BeforeFeature("USMech")]
    public static void BeforeFeatureUSMech()
    {
      WebDriverUSMech = new ChromeDriver();
      WebDriverUSMech.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      WebDriverUSMech.Navigate().GoToUrl(EnvironmentConfigSettings.BaseUrl);
      WebDriverUSMech.Manage().Window.Maximize();
  
      new LogonHelper(WebDriverUSMech).LogonToSite(EnvironmentConfigSettings.USMech_UserName, EnvironmentConfigSettings.USMech_Password,EnvironmentConfigSettings.UserAccountType);
    }

    [AfterFeature("USMech")]
    public static void AfterFeatureUSMech()
    {
      WebDriverUSMech.Dispose();
      WebDriverUSMech.Quit();
    }

    // USElec
    [BeforeFeature("USElec")]
    public static void BeforeFeatureUSElec()
    {
      WebDriverUSElec = new ChromeDriver();
      WebDriverUSElec.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      WebDriverUSElec.Navigate().GoToUrl(EnvironmentConfigSettings.BaseUrl);
      WebDriverUSElec.Manage().Window.Maximize();

      new LogonHelper(WebDriverUSElec).LogonToSite(EnvironmentConfigSettings.USElec_UserName, EnvironmentConfigSettings.USElec_Password, EnvironmentConfigSettings.UserAccountType);
    }

    [AfterFeature("USElec")]
    public static void AfterFeatureUSElec()
    {
      WebDriverUSElec.Dispose();
      WebDriverUSElec.Quit();
    }

    // CAMech
    [BeforeFeature("CAMech")]
    public static void BeforeFeatureCAMech()
    {
      WebDriverCAMech = new ChromeDriver();
      WebDriverCAMech.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      WebDriverCAMech.Navigate().GoToUrl(EnvironmentConfigSettings.BaseUrl);
      WebDriverCAMech.Manage().Window.Maximize();

      new LogonHelper(WebDriverCAMech).LogonToSite(EnvironmentConfigSettings.CAMech_UserName, EnvironmentConfigSettings.CAMech_Password, EnvironmentConfigSettings.UserAccountType);
    }

    [AfterFeature("CAMech")]
    public static void AfterFeatureCAMech()
    {
      WebDriverCAMech.Dispose();
      WebDriverCAMech.Quit();
    }

    // CAElec
    [BeforeFeature("CAElec")]
    public static void BeforeFeatureCAElec()
    {
      WebDriverCAElec = new ChromeDriver();
      WebDriverCAElec.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      WebDriverCAElec.Navigate().GoToUrl(EnvironmentConfigSettings.BaseUrl);
      WebDriverCAElec.Manage().Window.Maximize();

      new LogonHelper(WebDriverCAElec).LogonToSite(EnvironmentConfigSettings.CAElec_UserName, EnvironmentConfigSettings.CAElec_Password, EnvironmentConfigSettings.UserAccountType);
    }

    [AfterFeature("CAElec")]
    public static void AfterFeatureCAElec()
    {
      WebDriverCAElec.Dispose();
      WebDriverCAElec.Quit();
    }

    // UKMech
    [BeforeFeature("UKMech")]
    public static void BeforeFeatureUKMech()
    {
      WebDriverUKMech = new ChromeDriver();
      WebDriverUKMech.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(200);
      WebDriverUKMech.Navigate().GoToUrl(EnvironmentConfigSettings.BaseUrl);
      WebDriverUKMech.Manage().Window.Maximize();

      new LogonHelper(WebDriverUKMech).LogonToSite(EnvironmentConfigSettings.UKMech_UserName, EnvironmentConfigSettings.UKMech_Password, EnvironmentConfigSettings.UserAccountType);
    }

    [AfterFeature("UKMech")]
    public static void AfterFeatureUKMech()
    {
      WebDriverUKMech.Dispose();
      WebDriverUKMech.Quit();
    }

    // UKElec
    [BeforeFeature("UKElec")]
    public static void BeforeFeatureUKElec()
    {
      WebDriverUKElec = new ChromeDriver();
      WebDriverUKElec.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      WebDriverUKElec.Navigate().GoToUrl(EnvironmentConfigSettings.BaseUrl);
      WebDriverUKElec.Manage().Window.Maximize();

      new LogonHelper(WebDriverUKElec).LogonToSite(EnvironmentConfigSettings.UKElec_UserName, EnvironmentConfigSettings.UKElec_Password, EnvironmentConfigSettings.UserAccountType);
    }

    [AfterFeature("UKElec")]
    public static void AfterFeatureUKElec()
    {
      WebDriverUKElec.Dispose();
      WebDriverUKElec.Quit();
    }

    // CHMech
    [BeforeFeature("CHMech")]
    public static void BeforeFeatureCHMech()
    {
      WebDriverCHMech = new ChromeDriver();
      WebDriverCHMech.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      WebDriverCHMech.Navigate().GoToUrl(EnvironmentConfigSettings.BaseUrl);
      WebDriverCHMech.Manage().Window.Maximize();

      new LogonHelper(WebDriverCHMech).LogonToSite(EnvironmentConfigSettings.CHMech_UserName, EnvironmentConfigSettings.CHMech_Password, EnvironmentConfigSettings.UserAccountType);
    }

    [AfterFeature("CHMech")]
    public static void AfterFeatureCHMech()
    {
      WebDriverCHMech.Dispose();
      WebDriverCHMech.Quit();
    }

    // CHElec
    [BeforeFeature("CHElec")]
    public static void BeforeFeatureCHElec()
    {
      WebDriverCHElec = new ChromeDriver();
      WebDriverCHElec.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      WebDriverCHElec.Navigate().GoToUrl(EnvironmentConfigSettings.BaseUrl);
      WebDriverCHElec.Manage().Window.Maximize();

      new LogonHelper(WebDriverCHElec).LogonToSite(EnvironmentConfigSettings.CHElec_UserName, EnvironmentConfigSettings.CHElec_Password, EnvironmentConfigSettings.UserAccountType);
    }

    [AfterFeature("CHElec")]
    public static void AfterFeatureCHElec()
    {
      WebDriverCHElec.Dispose();
      WebDriverCHElec.Quit();
    }

  }
}
