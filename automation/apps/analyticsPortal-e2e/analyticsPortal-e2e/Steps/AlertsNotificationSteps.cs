using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  struct SummaryData
  {
    public string monitor;
    public string trigger;
    public string filterStates;
    public string filterCounties;
    public string filterCatalogs;
    public string alertName;
    public string notificationEndDate;
    public string emailAddresses;
    public string ads;
    public string triggerCount;
    public string triggerDates;
  }

  [Binding]
  public class AlertsNotificationSteps
  {
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly CANavHelper _modusNavHelper;
    private readonly AlertsHelper _alertsHelper;
    private AlertsPage _alertsPage;
    private WaitHelper _waitHelper;
    private SummaryData _summaryPage;
    private SummaryData _results;
    private string _testName;

    public AlertsNotificationSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _alertsPage = new AlertsPage(_webDriverManager);
      _modusNavHelper = new CANavHelper(_webDriverManager, output);
      _alertsHelper = new AlertsHelper(_webDriverManager, output);
      _output = output;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    [When(@"User starts a new ItemSearch (.*) Alert with (.*) catalog items")]
    public void WhenUserStartsANewSearchAlert(string freq, string catalogItems)
    {
      if (!_webDriverManager.WebDriver.Url.Contains("alerts")) _modusNavHelper.NavigateToPage("AlertsMFG");
      _alertsPage.ClickAddNewButton();
      _testName = SelectTestnameSearch("All", "All", catalogItems, freq, "ItemSearchCount");

      _summaryPage = new SummaryData
      {
        monitor= "ItemSearch",
        trigger= freq,
        filterStates= "All",
        filterCounties= "All",
        filterCatalogs= catalogItems,
        alertName= _testName,
        notificationEndDate= "default",
        emailAddresses = "default"
      };

      _results = _alertsHelper.AddNewAlertSearch(_testName, _summaryPage);
    }
 
    [When(@"User starts a new (.*) (.*) Alert with (.*) ad selection")]
    public void WhenUserStartsANewAdAlert(string adType, string freq, string adQuantity)
    {
      _output.WriteLine(" --- Ad type= {0}, trigger= {1}, adQuantity{2}", adType, freq, adQuantity);

      if (!_webDriverManager.WebDriver.Url.Contains("alerts")) _modusNavHelper.NavigateToPage("AlertsMFG");
      _alertsPage.ClickAddNewButton();
      _testName = SelectTestnameSearch("", "", "", freq, adType, adQuantity);       
      _summaryPage = new SummaryData                                        //  populate SummaryData struct with settings to use when creating the Alert
      {
        monitor = adType,
        trigger = freq,
        ads = adQuantity,
        alertName = _testName,
        notificationEndDate = "default",
        emailAddresses = "default"
      };
      _results = _alertsHelper.AddNewAlertAds(_testName, _summaryPage);     // run AddNewAlertAds() to fill in all fields for creating  Alert.
    }

    [Then(@"Assert the summary details for the new Alert")]
    public void ThenAssertTheSummaryDetailsForTheNewAlert()
    {
      _waitHelper.PowerNap("small");
    
      IDictionary<string, bool> dataValidations;
      dataValidations = _alertsHelper.SummaryPageValidations(_results, _testName);

      foreach (var (key, value) in dataValidations)
      {
        _output.WriteLine($" --- {key}: {value}");      // verify UI matches to expected values from JSON data file
        Assert.True(value);
      }

      _alertsHelper.SubmitAlert();
      _output.WriteLine(" --- new Alert created.");
    }

    private string SelectTestnameSearch(string states="", string counties="", string catalogItems="", string trigger="", string alertType="", string ads="")
    {
      string testName = "";

      if (alertType == "ItemSearchCount" && states == "All" && counties == "All" && catalogItems == "All" && trigger == "Daily") { testName = "DailyDefaultAll"; }
      if (alertType == "ItemSearchCount" && states == "All" && counties == "All" && catalogItems == "All" && trigger == "Weekly") { testName = "WeeklyDefaultAll"; }
      if (alertType == "ItemSearchCount" && states == "All" && counties == "All" && catalogItems == "one" && trigger == "Daily") { testName = "DailyDefaultOneCatalog"; }
      if (alertType == "ItemSearchCount" && states == "All" && counties == "All" && catalogItems == "multiple" && trigger == "Daily") { testName = "DailyDefaultMultiCatalog"; }
      if (alertType == "ItemSearchCount" && states == "All" && counties == "All" && catalogItems == "one" && trigger == "Weekly") { testName = "WeeklyOneCatalogItem"; }

      if (alertType == "AdImpression" && ads == "one" && trigger == "Daily") { testName = "AIDailyDefaultAdsOne"; }                           //
      if (alertType == "AdImpression" && ads == "multiple" && trigger == "Daily") { testName = "AIDailyDefaultAdsMulti"; }
      if (alertType == "AdImpression" && ads == "All" && trigger == "Weekly") { testName = "AIWeeklyDefaultAdsAll"; }
      if (alertType == "AdClick" && ads == "All" && trigger == "Daily") { testName = "ACDailyDefaultAdsOne"; }
      if (alertType == "AdClick" && ads == "multiple" && trigger == "Daily") { testName = "ACDailyDefaultAdsMulti"; }
      if (alertType == "AdClick" && ads == "All" && trigger == "Weekly") { testName = "ACWeeklyDefaultAdsAll"; }                             //

      return testName;
    }
  }
}
