using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow;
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
    public string dateRange;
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
    private SummaryData _newAlert;
    private SummaryData _results;
    private string _testName;

    public AlertsNotificationSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _alertsPage = new AlertsPage(_webDriverManager);
      _modusNavHelper = new CANavHelper(_webDriverManager, scenarioContext, output);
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
      _testName = _alertsHelper.SelectTestname("All", "All", catalogItems, freq, "ItemSearch");

      _inputData = new SummaryData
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

      _results = _alertsHelper.AddNewAlertSearch(_testName, _inputData);
    }
 
    [When(@"User starts a new (.*) (.*) Alert with (.*) (.*) selected")]
    public void WhenUserStartsANewAdAlert(string adType, string freq, string adQuantity, string ad)
    {
      if (!_webDriverManager.WebDriver.Url.Contains("alerts")) _modusNavHelper.NavigateToPage("AlertsMFG");
      _alertsPage.ClickAddNewButton();                    
      _inputData = AssembleAlert(freq, adType, adQuantity);                        // populate SummaryData struct with values for creating new Alert
      _results = _alertsHelper.AddNewAlertAds(_testName, _inputData);
    }

    [Then(@"A new alert has been created")]
    public void ThenANewAlertHasBeenCreated()
    {
      _alertsHelper.ValidateAlertSummaryPage(_results, _testName);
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
      if (alertType.Contains("Search"))
      {
        _inputData = AssembleAlert("Daily", alertType, catalogItems: "All");
        _results = _alertsHelper.AddNewAlertSearch(_testName, _inputData);
      }
      else
      {
        _inputData = AssembleAlert("Daily", alertType, adQuantity: "one");
        _results = _alertsHelper.AddNewAlertAds(_testName, _inputData);
      }

      _alertsHelper.ValidateAlertSummaryPage(_results, _testName);
      _alertsHelper.SubmitAlert("create");
      _output.WriteLine("-- new Alert created. Alert name= " + _results.alertName);
      _waitHelper.PowerNap("small");
      _alertsHelper.SelectAlert(_results.alertName);  
      _alertsPage.ClickAlertEditButton();                                           // start editing the Alert
      if (alertType.Contains("Search"))
      {
        _inputData = AssembleAlert("Weekly", alertType, catalogItems: "one");
        _results = _alertsHelper.AddNewAlertSearch("Edit " + _testName, _inputData);
      }
      else
      {
        _inputData = AssembleAlert("Weekly", "AdClick", adQuantity: "two");
        _results = _alertsHelper.AddNewAlertAds("Edit " + _testName, _inputData);
      }
    }

    [Then(@"The changes for existing Alert are saved")]
    public void ThenTheChangesForExistingAlertAreSaved()
    {
      _alertsHelper.ValidateAlertSummaryPage(_results, _testName);
      _alertsHelper.SubmitAlert("edit");
      _output.WriteLine("-- existing Alert changes saved. Alert name= " + _results.alertName);
      _waitHelper.PowerNap("small");
      _alertsHelper.SelectAlert(_results.alertName);
      _alertsHelper.SubmitAlert("delete");
      _output.WriteLine("-- Alert now deleted. Alert name= " + _results.alertName);
    }

    [When(@"User selects an existing Alert - (.*)")]
    public void WhenUserSelectsAnExistingAlert(string alertType)
    {
      if (!_webDriverManager.WebDriver.Url.Contains("alerts")) _modusNavHelper.NavigateToPage("AlertsMFG");
      _alertsPage.ClickAddNewButton();                                              // Create a new Alert
      if (alertType.Contains("Search"))
      {
        _inputData = AssembleAlert("Weekly", alertType, catalogItems: "one");
        _results = _alertsHelper.AddNewAlertSearch(_testName, _inputData);
      }
      else
      {
        _inputData = AssembleAlert("Daily", "AdClick", adQuantity: "one");
        _results = _alertsHelper.AddNewAlertAds(_testName, _inputData);
      }
      _alertsHelper.ValidateAlertSummaryPage(_results, _testName);
      _alertsHelper.SubmitAlert("create");
      _output.WriteLine("-- new Alert created. Alert name= " + _results.alertName);
      _waitHelper.PowerNap("small");
      _alertsHelper.SelectAlert(_results.alertName);                              // Select the new Alert
      _newAlert = _alertsHelper.CaptureAlertSettings(alertType, _results.alertName);
      _alertsPage.ClickAlertCloseButton();
    }

    [Then(@"The Alert details are matched to the inputs when Alert was created")]
    public void ThenTheAlertDetailsAreDisplayed()
    {
      _output.WriteLine("Verify Alert details");
      _alertsHelper.ValidateDisplayedAlert(_results, _newAlert);
      _alertsHelper.SelectAlert(_results.alertName);
      _alertsHelper.SubmitAlert("delete");
      _output.WriteLine("-- Alert now deleted. Alert name= " + _results.alertName);
    }

    private SummaryData AssembleAlert(string frequency, string alertType, string adQuantity="", string catalogItems="")
    {
      if (alertType.Contains("Search"))
      {
        _testName = _alertsHelper.SelectTestname("All", "All", catalogItems, frequency, "ItemSearch");
        _inputData = new SummaryData            //  populate SummaryData struct for an ItemSearch Alert
        {
          monitor = "ItemSearch",
          trigger = frequency,
          filterStates = "All",
          filterCounties = "All",
          filterCatalogs = catalogItems,
          alertName = _testName,
          notificationEndDate = "default",
          emailAddresses = "default"
        };
      } else
      {
        _testName = _alertsHelper.SelectTestname("", "", "", frequency, alertType, adQuantity);
        _inputData = new SummaryData             //  populate SummaryData struct for an Ad Alert
        {
          monitor = alertType,
          trigger = frequency,
          ads = adQuantity,
          alertName = _testName,
          notificationEndDate = "default",
          emailAddresses = "default"
        };
      }
      return _inputData;
    }
  }
}
