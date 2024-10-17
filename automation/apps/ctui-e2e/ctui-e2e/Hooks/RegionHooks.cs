//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.assemblyLibrary.Helpers.AssemblyBuilder;
//using MEP.automation.assemblyLibrary.Pages.Assemblies;
//using MEP.automation.assemblyLibrary.Pages.AssemblyBuilder;
//using MEP.automation.authentication.Helper;
//using MEP.automation.core;
//using MEP.automation.core.Configuration;
//using MEP.automation.core.Helpers;
//using MEP.automation.core.Pages;
//using OpenQA.Selenium;
//using System;
//using System.Collections;
//using System.IO;
//using System.Linq;
//using TechTalk.SpecFlow;
//using TechTalk.SpecFlow.Infrastructure;
//using Xunit;
//using Xunit.Abstractions;

//[assembly: CollectionBehavior(DisableTestParallelization = true)]
//namespace ctui_e2e.Hooks
//{
//  [Binding]
//  public class RegionHooks
//  {
//    private static WebDriverManager _webDriverManager;
//    private ScenarioContext _scenarioContext;
//    private ISpecFlowOutputHelper _specFlowOutputHelper;

//    public RegionHooks(ScenarioContext scenarioContext, ISpecFlowOutputHelper specFlowOutputHelper, WebDriverManager webDriverManager)
//    {
//      _scenarioContext = scenarioContext;
//      _specFlowOutputHelper = specFlowOutputHelper;
//      _webDriverManager = webDriverManager;
//    }

//    public enum RegionIndustry
//    {
//      CAElec,
//      CAMech,
//      CHElec,
//      CHMech,
//      UKElec,
//      UKMech,
//      USElec,
//      USMech
//    }

//    [AfterTestRun]
//    public static void AfterTestRun(WebDriverManager webDriverManager)
//    {
//      webDriverManager.ReleaseWebDrivers();
//    }

//    [BeforeScenario()]
//    public static void BeforeScenarioRun(FeatureContext featureContext, ScenarioContext scenarioContext, WebDriverManager webDriverManager,
//      ITestOutputHelper outputHelper)
//    {
//      var scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

//      if (!Enum.GetValues(typeof(RegionIndustry)).Cast<RegionIndustry>().Any(ri => ri.ToString() == scenarioRegionIndustry))
//      {
//        throw new Exception($"The specified regionIndustry is invalid: {scenarioRegionIndustry}");
//      }
//      else
//      {
//        outputHelper.WriteLine($"Starting webdriver for : {featureContext.FeatureInfo.Title} ");
//        webDriverManager.StartWebDriver(scenarioRegionIndustry);
//        var _assembliesPage = new AssembliesPage(webDriverManager);

//        if (!webDriverManager.IsWebDriverLoggedin(scenarioRegionIndustry))
//        {
//          outputHelper.WriteLine($"Logging in webdriver for : {featureContext.FeatureInfo.Title} ");
//          WaitHelper waitHelper = new WaitHelper(webDriverManager);
//          var login = ConfigurationHelper.EnvironmentConfiguration.Logins.Find(login => login.RegionIndustryId == scenarioRegionIndustry);
//          new LoginHelper(webDriverManager).LoginToSite(
//          login.UserName,
//          login.Password);
//          _assembliesPage.WaitUntilAddFolderButtonExists();
//          webDriverManager.SetDriverLoggedIn(scenarioRegionIndustry);
//        }
//        else
//        {
//          WaitHelper waitHelper = new WaitHelper(webDriverManager);
//          webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assemblies");
//          _assembliesPage.WaitUntilAddFolderButtonExists();
//        }
//      }

//      if (webDriverManager.WebDriver.Url != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assemblies")
//      {
//        var _assembliesPage = new AssembliesPage(webDriverManager);
//        webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assemblies");
//        WaitHelper waitHelper = new WaitHelper(webDriverManager);
//        waitHelper.WaitUntilUrlContains("assemblies");
//        _assembliesPage.WaitUntilAddFolderButtonExists();
//      }
//      Console.WriteLine("Starting Scenario " + scenarioContext.ScenarioInfo.Title);
//    }

//    [AfterScenario()]
//    public void AfterScenarioRun(WebDriverManager webDriverManager, Spinners spinner, AssembliesPage assembliesPage, AssemblyBuilderPage assemblyBuilderPage, AssemblyBuilderHelper assemblyBuilderHelper)
//    {
//      var _assembliesHelper = new AssembliesHelper(webDriverManager, spinner, assembliesPage, assemblyBuilderPage, assemblyBuilderHelper);
//      webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assemblies");
//      _assembliesHelper.DeleteAllFolders();
//    }

//    [AfterStep()]
//    public void MakeScrenshotOnError()
//    {
//      if (_scenarioContext.TestError != null)
//      {
//        string scenarioTitle = _scenarioContext.ScenarioInfo.Title;
//        scenarioTitle = scenarioTitle.Replace(" ", String.Empty);
//        var fileName = Path.ChangeExtension(scenarioTitle, "png");
//        Screenshot ss = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();

//        ss.SaveAsFile(fileName);
//        _specFlowOutputHelper.AddAttachment(fileName);

//        _specFlowOutputHelper.WriteLine("An error was encountered: " + _scenarioContext.TestError.Message);
//        _specFlowOutputHelper.WriteLine("Error was of type: " + _scenarioContext.TestError.GetType().Name);
//      }
//    }
//  }
//}
