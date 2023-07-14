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
  struct SummaryData                // data structure for passing values used throughout all Alerts processing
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
    private readonly CALoginHelper _caLoginHelper;
    private AlertsPage _alertsPage;
    private WaitHelper _waitHelper;
    private SummaryData _inputData;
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
      _caLoginHelper = new CALoginHelper(_webDriverManager, _output);
      _caLoginHelper.WaitForPageToRefresh();
    }

    [When(@"User starts a new ItemSearch (.*) Alert with (.*) catalog items")]
    public void WhenUserStartsANewSearchAlert(string freq, string catalogItems)
    {
      if (!_webDriverManager.WebDriver.Url.Contains("alerts")) _modusNavHelper.NavigateToPage("AlertsMFG");
      _alertsPage.ClickAddNewButton();
      _testName = SelectTestname("All", "All", catalogItems, freq, "ItemSearch");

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
 
    [When(@"User starts a new (.*) (.*) Alert with (.*) (.*) selected")]
    public void WhenUserStartsANewAdAlert(string adType, string freq, string adQuantity, string ad)
    {
      if (!_webDriverManager.WebDriver.Url.Contains("alerts")) _modusNavHelper.NavigateToPage("AlertsMFG");
      _alertsPage.ClickAddNewButton();                    
      AssembleAdAlert(freq, adType, adQuantity);                        // populate SummaryData struct with values for creating new Alert
      _results = _alertsHelper.AddNewAlertAds(_testName, _inputData);
    }

    [Then(@"A new alert has been created")]
    public void ThenANewAlertHasBeenCreated()
    {
      ValidateAlertSummaryPage();
      _alertsHelper.SubmitAlert("create");
      _output.WriteLine(" --  a new Alert created. Alert name= " + _results.alertName);
      _waitHelper.PowerNap("small");
      _alertsHelper.SelectAlert(_results.alertName);
      _alertsHelper.SubmitAlert("delete");
      _output.WriteLine("-- Alert now deleted. Alert name= " + _results.alertName);
    }

    [When(@"User makes changes to existing Alert - (.*), (.*)")]
    public void WhenUserMakesChangesToExistingAlert(string alertType, string frequency)
    {
      if (!_webDriverManager.WebDriver.Url.Contains("alerts")) _modusNavHelper.NavigateToPage("AlertsMFG");
      _alertsPage.ClickAddNewButton();                                              // Create a new Alert
      AssembleAdAlert("Daily", alertType, "one");
      _results = _alertsHelper.AddNewAlertAds(_testName, _inputData);
      ValidateAlertSummaryPage();
      _alertsHelper.SubmitAlert("create");
      _output.WriteLine("-- new Alert created. Alert name= " + _results.alertName);
      _waitHelper.PowerNap("small");
      _alertsHelper.SelectAlert(_results.alertName);  
      _alertsPage.ClickAlertEditButton();                                           // start editing the Alert
      AssembleAdAlert("Weekly", "AdClick", "two");
      _results = _alertsHelper.AddNewAlertAds("Edit "+ _testName, _inputData);
    }

    [Then(@"The changes for existing Alert are saved")]
    public void ThenTheChangesForExistingAlertAreSaved()
    {
      ValidateAlertSummaryPage();
      _alertsHelper.SubmitAlert("edit");
      _output.WriteLine("-- existing Alert changes saved. Alert name= " + _results.alertName);
      _waitHelper.PowerNap("small");
      _alertsHelper.SelectAlert(_results.alertName);
      _alertsHelper.SubmitAlert("delete");
      _output.WriteLine("-- Alert now deleted. Alert name= " + _results.alertName);

    }

    private void AssembleAdAlert(string freq, string adType, string adQuantity)
    {
      _testName = SelectTestname("", "", "", freq, adType, adQuantity);
      _inputData = new SummaryData                    //  populate SummaryData struct with settings to use when creating the Alert
      {
        monitor = adType,
        trigger = freq,
        ads = adQuantity,
        alertName = _testName,
        notificationEndDate = "default",
        emailAddresses = "default"
      };
    }

    private void ValidateAlertSummaryPage()
    {
      _waitHelper.PowerNap("small");

      IDictionary<string, bool> dataValidations;
      dataValidations = _alertsHelper.SummaryPageValidations(_results, _testName);

      foreach (var (key, value) in dataValidations)
      {
        _output.WriteLine($" --- {key}: {value}");      // verify UI matches to expected values from JSON data file
        Assert.True(value);
      }
    }

    private string SelectTestname(string states="", string counties="", string catalogItems="", string trigger="", string alertType="", string ads="")
    {
      string testName = "";

      if (alertType == "ItemSearch" && states == "All" && counties == "All" && catalogItems == "All" && trigger == "Daily") { testName = "DailyDefaultAll"; }
      if (alertType == "ItemSearch" && states == "All" && counties == "All" && catalogItems == "All" && trigger == "Weekly") { testName = "WeeklyDefaultAll"; }
      if (alertType == "ItemSearch" && states == "All" && counties == "All" && catalogItems == "one" && trigger == "Daily") { testName = "DailyDefaultOneCatalog"; }
      if (alertType == "ItemSearch" && states == "All" && counties == "All" && catalogItems == "multiple" && trigger == "Daily") { testName = "DailyDefaultMultiCatalog"; }
      if (alertType == "ItemSearch" && states == "All" && counties == "All" && catalogItems == "one" && trigger == "Weekly") { testName = "WeeklyOneCatalogItem"; }

      if (alertType == "AdImpression" && ads == "one" && trigger == "Daily") { testName = "AIDailyDefaultAdsOne"; }                           //
      if (alertType == "AdImpression" && ads == "multiple" && trigger == "Daily") { testName = "AIDailyDefaultAdsMulti"; }
      if (alertType == "AdImpression" && ads == "All" && trigger == "Weekly") { testName = "AIWeeklyDefaultAdsAll"; }
      if (alertType == "AdImpression" && ads == "All" && trigger == "Monthly") { testName = "AIMonthlyDefaultAdsAll"; }                       //
      if (alertType == "AdClick" && ads == "one" && trigger == "Daily") { testName = "ACDailyDefaultAdsOne"; }
      if (alertType == "AdClick" && ads == "multiple" && trigger == "Daily") { testName = "ACDailyDefaultAdsMulti"; }
      if (alertType == "AdClick" && ads == "All" && trigger == "Weekly") { testName = "ACWeeklyDefaultAdsAll"; }                             //
      if (alertType == "AdClick" && ads == "two" && trigger == "Weekly") { testName = "ACWeeklyDefaultAdsTwo"; }

      return testName;
    }
  }
}
