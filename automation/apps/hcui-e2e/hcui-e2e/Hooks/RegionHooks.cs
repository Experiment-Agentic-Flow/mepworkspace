using hcui_e2e.Helpers.AssemblyBuilder;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.TestData;
using MEP.automation.authentication.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using Microsoft.AspNetCore.Http.HttpResults;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit;
using Xunit.Abstractions;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace hcui_e2e.Hooks
{
  [Binding]
  public class RegionHooks
  {
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private CommonHelper _commonHelper;
    private FavoritesHelper _favoritesHelper;
    private FeatureContext _featureContext;
    private ISpecFlowOutputHelper _specFlowOutputHelper;
    private ITestOutputHelper _outputHelper;
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private ScenarioContext _scenarioContext;
    private static WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public RegionHooks(AssemblyBuilderHelper assemblyBuilderHelper, FeatureContext featureContext, ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, ITestOutputHelper outputHelper,
      WebDriverManager webDriverManager, CommonHelper commonHelper, FavoritesHelper favoritesHelper)
    {
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _featureContext = featureContext;
      _outputHelper = outputHelper;
      _scenarioContext = scenarioContext;
      _specFlowOutputHelper = specFlowOutputHelper;
      _webDriverManager = webDriverManager;
      _commonHelper = commonHelper;
      _favoritesHelper = favoritesHelper;
    }

    public enum RegionIndustry
    {
      CAElec,
      CAMech,
      CHElec,
      CHMech,
      UKElec,
      UKMech,
      USElec,
      USMech,
      SXUSElec,
      SXUKElec,
      USPro
    }

    [BeforeScenario()]
    public static void BeforeScenarioRun(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager,
      ITestOutputHelper outputHelper)
    {
      var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
      {
        throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
      }
      else
      {
        outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title} ");
        webDriverManager.StartWebDriver(scenarioRegionIndustry);

        // Commenting this method to check the CICD Build issue
        // webDriverManager.SetupNetworkLogging();

        var _estimatesPage = new EstimatesPage(webDriverManager);

        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
        {
          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
          new LoginHelper(webDriverManager).LoginToSite(
          login.UserName,
          login.Password);
          _estimatesPage.WaitUntilCreateEstimateButtonVisible();
          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
        }
        else
        {
          WaitHelper waitHelper = new WaitHelper(webDriverManager);
          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/all-estimates");
          _estimatesPage.WaitUntilCreateEstimateButtonVisible();
        }
      }

      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/all-estimates")
      {
        var _estimatesPage = new EstimatesPage(webDriverManager);
        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/all-estimates");
        WaitHelper waitHelper = new WaitHelper(webDriverManager);
        waitHelper.WaitUntilUrlContains("all-estimates");
        _estimatesPage.WaitUntilCreateEstimateButtonVisible();
      }
      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
    }

    [AfterScenario]
    public void OnError()
    {
      if (_scenarioContext.TestError != null)
      {
        string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
        var fileName = Path.ChangeExtension(scenarioTitle, "png");
        Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
        ss.SaveAsFile(fileName);
        _specFlowOutputHelper.AddAttachment(fileName);
        _specFlowOutputHelper.WriteLine("An error was encountered: " + _scenarioContext.TestError.Message);
        _specFlowOutputHelper.WriteLine("Error was of type: " + _scenarioContext.TestError.GetType().Name);
      }
    }

    [AfterScenario]
    public void CloseExtraBrowserWindowsOnError()
    {
      IList<string> windowsCount = new List<string>(_webDriverManager.WebDriver.WindowHandles);
      if (windowsCount.Count > 1)
      {
        for (int i = windowsCount.Count - 1; i >= 1; i--)
        {
          _webDriverManager.WebDriver.SwitchTo().Window(_webDriverManager.WebDriver.WindowHandles[i]).Close();
        }
        _webDriverManager.WebDriver.SwitchTo().Window(_webDriverManager.WebDriver.WindowHandles[0]);
      }
    }

    [AfterScenario]
    public void Cleanup()
    {
      var scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      var myContent = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().ElementAtOrDefault(1).Value?.ToString();

      if (scenarioRegionIndustry == "USPro" && myContent != "Item Library-Trade Service")
      {
        _assemblyBuilderHelper.HandleCloseModalIfVisible();
        _commonHelper.CommonStepsAfterTakeoffAssemblyLibrary();
        _commonHelper.SelectMenuFromMyContent("Favorites Lists");
        _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
        _commonHelper.SelectMenuFromMyContent("Item Library");
        _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      }
      if (scenarioRegionIndustry == "USPro" && myContent == "Item Library-Trade Service")
      {
        _commonHelper.CommonStepsAfterTakeoffAssemblyLibrary();
        _commonHelper.SelectMenuFromMyContent("Item Library-Trade Service");
        _commonHelper.CommonStepsAfterTakeoffItemLibraryTradeService();
      }
    }

    [AfterScenario]
    public void CleanupItemLibraryTradeService()
    {
      var myContent = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().ElementAtOrDefault(1).Value?.ToString();
      var typeOfItem = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().ElementAtOrDefault(2).Value?.ToString();

      if (_scenarioContext.TryGetValue("InitialItemDetails", out EstimateLineItemData initialItemDetails))
      {
        _commonHelper.SelectMenuFromMyContent("Item Library-Trade Service");
        _commonHelper.CommonStepsAfterTakeoffItemLibraryTradeServiceDynamic(initialItemDetails);
      }

      if (myContent == "Item Library-Trade Service" && typeOfItem == "Trade Service")
      {
        _commonHelper.SelectMenuFromMyContent("Item Library-Trade Service");
        _commonHelper.CommonStepsAfterTakeoffItemLibraryTradeService();
      }
      if (myContent == "Item Library-Trade Service" && typeOfItem == "Trimble Assembly")
      {
        _commonHelper.SelectMenuFromMyContent("Item Library-Trade Service");
        _commonHelper.CommonStepsAfterTakeoffTrimbleAssembly();
      }
    }

    //[AfterTestRun]
    //public static void AfterTestRun(WebDriverManager webDriverManager)
    //{
    //  webDriverManager.ReleaseWebDrivers();
    //}

    [AfterFeature]
    public static void AfterFeatureRun(WebDriverManager webDriverManager)
    {
      webDriverManager.ReleaseWebDrivers();
    }
  }
}
