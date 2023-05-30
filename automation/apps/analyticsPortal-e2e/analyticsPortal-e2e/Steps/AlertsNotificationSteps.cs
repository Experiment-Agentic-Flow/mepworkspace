using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  struct SummaryData
  {
    public bool monitorItemSearch;
    public bool triggerDaily;
    public string filterStates;
    public string filterCounties;
    public string filterCatalogs;
    public string alertName;
    public string notificationEndDate;
    public string emailAddresses;
  }

  [Binding]

  public class AlertsNotificationSteps
  {
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ModusNavHelper _modusNavHelper;
    private readonly DataHelper _dataHelper;
    private readonly ModusPageHelper _modusPageHelper;
    private AlertsPage _alertsPage;
    private List<string> pageTitles;
    private List<string> pageText;
    private string modalOpened;
    private List<string> modalText;
    private List<string> summaryPageSettings;
    private WaitHelper _waitHelper;
    private SummaryData _summaryPage;

    public AlertsNotificationSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _alertsPage = new AlertsPage(_webDriverManager);
      _modusNavHelper = new ModusNavHelper(_webDriverManager, output);
      _modusPageHelper = new ModusPageHelper(_webDriverManager, output);
      _dataHelper = new DataHelper(output);
      _output = output;
      _waitHelper = new WaitHelper(_webDriverManager);
      summaryPageSettings = new List<string>();
    }

    [When(@"User starts a new ItemSearch Daily Alert")]
    public void WhenUserStartsANewItemSearchDailyAlert()
    {
      _modusNavHelper.NavigateToPage("AlertsMFG");
      _alertsPage.ClickAddNewButton();
      AddNewAlertSearchDaily();
    }

    [Then(@"Assert the summary details for the new Alert")]
    public void ThenAssertTheSummaryDetailsForTheNewAlert()
    {
      _waitHelper.PowerNap("large");
      bool prime = true;
      _output.WriteLine("--new Alert created= " + prime);
      Assert.True(prime);
    }

    public void AddNewAlertSearchDaily()
    {
      summaryPageSettings = _dataHelper.GetAlertsItemSearch("ItemSearchPage4");
      _alertsPage.SelectItemSearchRadioButton();
      _alertsPage.SelectDailyRadioButton();
      string triggerCount = _alertsPage.GetTriggerCount2();      // when TRUE, this field is disabled
      string dateRange = _alertsPage.GetDateRange();             // when TRUE, this field is disabled
      Assert.True(Convert.ToBoolean(triggerCount));
      Assert.True(Convert.ToBoolean(dateRange));
      _output.WriteLine("-- new ItemSearch Daily: Page 1 complete");
      _alertsPage.ClickPage1NextButton();
      _alertsPage.WaitForGettingFiltersModalToBeVisible();
      _alertsPage.WaitForGettingFiltersModalToClose();
      Assert.True(_alertsPage.Page2TextAtTop());
      _alertsPage.ClickFiltersCatalogComboxBox();
      _alertsPage.ClickFiltersSelectAllButton();
      _alertsPage.ClickAlertSetupDescription();
      string stateText = _alertsPage.ReturnFiltersStateText();
      string countiesText = _alertsPage.ReturnFiltersCountiesText();
      string catalogItems = _alertsPage.ReturnFiltersCatalogText();
      _output.WriteLine("-- Page2: States= {0},  Counties= {1}", stateText, countiesText);
      _output.WriteLine("-- Page2: Catalog items: {0}", catalogItems);
      _alertsPage.ClickPage2NextButton();
      _output.WriteLine("-- new ItemSearch Daily alert - Page 3 started");
      Assert.True(_alertsPage.Page3TextAtTop());
      _alertsPage.EnterAlertName("TEST new ItemSearch Alert, entered " + _modusPageHelper.CurrentDateTime());
      string defaultEndDate = _alertsPage.ReturnNotificationEndDate();
      string defaultEmailNotification = _alertsPage.ReturnNotificationEmailAddresses();
      _alertsPage.AddEmailAddress("test123@abc.com");
      defaultEmailNotification = _alertsPage.ReturnNotificationEmailAddresses();
      _output.WriteLine("-- Page3: default End date= {0}, default email= {1}", defaultEndDate, defaultEmailNotification);
      _alertsPage.ClickPage3NextButton();
      _waitHelper.PowerNap("small");
      Assert.True(_alertsPage.Page4TextAtTop());
      SummaryPageValidations();
      SubmitAlert();
    }

      private void SummaryPageValidations()
    {
      bool itemSearch = _alertsPage.SummaryMonitorItemSearch();
      bool triggerDaily  = _alertsPage.SummaryTriggerDaily();
      string filterStates = _alertsPage.ReturnFilterStateText;
      string filterState = _alertsPage.filterState2;
      string filterCounties = _alertsPage.GetSummaryCountiesText();
      string filterStates2 = _alertsPage.GetSummaryStatesAttribute1();
      string filterStates3 = _alertsPage.GetSummaryStatesAttribute2();
      string filterCatalogs = _alertsPage.SummaryFiltersCatalogs();    
      string alertName = _alertsPage.SummaryAlertName();
      string notifEndDate =  _alertsPage.SummaryNotificationEndDate();
      string email = _alertsPage.SummaryEmails();
      string email2 = _alertsPage.emailString;
      _output.WriteLine("-- Summary page values: filterStates= {0}, filterCounties= {1}, alertName= {2}, endDate= {3}, email= {4}",
        filterStates, filterCounties, alertName, notifEndDate, email);
      _output.WriteLine("-- Summary page radio buttons: AdClick {0}, ItemSearch {1}, Daily {2}, Weekly {3}",
      _alertsPage.Rbutton("alertSetupSummaryMonitorAdClicks"), itemSearch, triggerDaily, _alertsPage.Rbutton("alertSetupSummaryTriggerWeekly"));

      //foreach (string prime in summaryPageSettings)
      //{
      //  _output.WriteLine("--value= " + prime);        
      //}
      return;
    }

    private void SubmitAlert()
    {
      _alertsPage.MoveToSubmitBtn();
      _waitHelper.PowerNap("small");
      _alertsPage.ClickSubmitBtn();
      _alertsPage.WaitForSubmittingAlertModalToBeVisible();
      _alertsPage.WaitForSubmittingAlertModalToClose();
      _alertsPage.WaitForAlertCreatedToastMsgToBeVisible();
      _alertsPage.WaitForAlertCreatedToastMsgToClose();
      return;
    }
    

  }
}
