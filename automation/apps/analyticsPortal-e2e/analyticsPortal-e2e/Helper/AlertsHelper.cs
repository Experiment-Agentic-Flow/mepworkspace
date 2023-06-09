using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using Microsoft.AspNetCore.Components.Authorization;
using System;
using System.Collections.Generic;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class AlertsHelper
  {
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private readonly AlertsPage _alertsPage;
    private ITestOutputHelper _output;
    private readonly DataHelper _dataHelper;
    private readonly ModusPageHelper _modusPageHelper;

    public AlertsHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _modusPageHelper = new ModusPageHelper(_webDriverManager, output);
      _output = output;
    }

    #region Create Methods  

    public List<string> AddNewAlertSearch(string testName, string frequency, string filtersState= "All", string filtersCounties= "All",
      string filtersCatalog= "All", string notifEndDate= "default", string email= "default")
    {
      _alertsPage.SelectItemSearchRadioButton();
      SelectFrequency(frequency);                                                 // SELECT BY frequency
      _alertsPage.ClickPage1NextButton();
      _alertsPage.WaitForGettingFiltersModalToBeVisible();                        // Page 2
      _alertsPage.WaitForGettingFiltersModalToClose();
      Assert.True(_alertsPage.Page2TextAtTop());
      SelectFilters(filtersState, filtersCounties, filtersCatalog);              // SELECT states, counties, catalog items
      _alertsPage.ClickPage2NextButton();              
      Assert.True(_alertsPage.Page3TextAtTop());                                 // Page 3
      string alertName = "TEST ItemSearch " + testName + " entered " + _modusPageHelper.CurrentDateTime();
      _alertsPage.EnterAlertName(alertName); 
      string endDate = NotificationEnddate(notifEndDate);                        // SELECT BY notifEndDate value
      string emailNotification = EmailAddresses(email);                          // SELECT BY email value
      _alertsPage.ClickPage3NextButton();
      _waitHelper.PowerNap("small");
      Assert.True(_alertsPage.Page4TextAtTop());                                 // Page 4
      List<string> sps = SummaryPageSettings(frequency, filtersState, filtersCounties, filtersCatalog, alertName, endDate, emailNotification);
      return sps;
    }

    public List<string> SummaryPageSettings(string freq, string filterStates, string filterCounties, string filterCatalogs,
      string alertName, string notifEndDate, string emailNotification)
    {
      string monitor = _alertsPage.SummaryMonitorItemSearch() ? "ItemSearchCount" : "not ItemSearch";        // monitor - not an arg               
      string trigger = (freq == "Daily" && _alertsPage.SummaryMonitorItemSearch()) ? "Daily" : "not Daily";  // frequency              
      string states = _alertsPage.GetSummaryStatesText();                // filterStates
      Assert.Equal(filterStates, states);
      string counties = _alertsPage.GetSummaryCountiesText();                 // filterCounties
      Assert.Equal(filterCounties, counties);
      string catalogItems = _alertsPage.GetSummaryCatalogsText();             // filterCatalog
      Assert.Equal(filterCatalogs, catalogItems);
      string name = _alertsPage.GetSummaryAlertnameText();                           // alertname
      Assert.Equal(alertName, name);
      string endDate = _alertsPage.GetSummaryNotifEndDateText();              // endDate
      Assert.Equal(notifEndDate, endDate);
      string emailAddresses = _alertsPage.GetSummaryEmails();                    // email
      //Assert.Equal(emailNotification, emailAddresses);
      _output.WriteLine("-- Summary page data: states= {0}, counties= {1}, catalogItems= {2}, alertName= {3}, endDate= {4}, email= {5}",
        states, counties, catalogItems, name, endDate, emailAddresses);
      List<string> summaryPageData = new List<string>(new string[] { monitor, trigger, filterStates, filterCounties, filterCatalogs,
        alertName, notifEndDate, emailAddresses });

      return summaryPageData;
    }

    public List<bool> SummaryPageValidations(List<string> summaryData, string testName)
    {
      Dictionary<string, string> jsonData = _dataHelper.ReadAlertsData(testName);  // retrieve data for specified testName
      List<bool> dataValidations = new List<bool>();

      dataValidations.Add( jsonData["Monitor"] == summaryData[0] );
      dataValidations.Add( jsonData["Trigger"] == summaryData[1] );
      dataValidations.Add( jsonData["FilterStates"] == summaryData[2] );
      dataValidations.Add( jsonData["FilterCounties"] == summaryData[3] );
      dataValidations.Add( jsonData["FilterCatalogs"] == summaryData[4] );
      if (jsonData["AlertName"] == "default")
      {
        dataValidations.Add(summaryData[5].Contains("TEST ItemSearch " + testName));
      }
      if (jsonData["NotifEndDate"] == "default")
      {
        dataValidations.Add(summaryData[6].Contains("/2023"));
      }
      if (jsonData["NotifEmail"] == "default")
      {
        dataValidations.Add(summaryData[7].Contains("mep1-nibco@trimbleautomation.com"));
      }

      return dataValidations;
    }

    public void SubmitAlert()
    {
      _alertsPage.MoveToSubmitBtn();
      _alertsPage.ClickSubmitBtn();
      _alertsPage.WaitForSubmittingAlertModalToBeVisible();
      _alertsPage.WaitForSubmittingAlertModalToClose();
      _alertsPage.WaitForAlertCreatedToastMsgToBeVisible();
      _alertsPage.WaitForAlertCreatedToastMsgToClose();
      return;
    }

    #endregion

    #region Other Methods

    public void SelectFrequency(string frequency)
    { 
      switch (frequency)
      {
        case "Daily":
          _alertsPage.SelectDailyRadioButton();
          Assert.True(Convert.ToBoolean(_alertsPage.IsTriggerCountDisabled()));   // when TRUE, this field is disabled    
          Assert.True(Convert.ToBoolean(_alertsPage.IsDateRangeDisabled()));      // when TRUE, this field is disabled       
          break;
        case "Weekly":
          _alertsPage.SelectWeeklyRadioButton();
          Assert.True(Convert.ToBoolean(_alertsPage.IsTriggerCountDisabled()));
          Assert.True(Convert.ToBoolean(_alertsPage.IsDateRangeDisabled()));
          break;
        case "Monthly":
          _alertsPage.SelectMonthlyRadioButton();
          Assert.True(Convert.ToBoolean(_alertsPage.IsTriggerCountDisabled()));
          Assert.True(Convert.ToBoolean(_alertsPage.IsDateRangeDisabled()));
          break;
        case "Count":
          _alertsPage.SelectCountRadioButton();
          _alertsPage.EnterTriggerCount(999);         
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }
    }

    public void SelectFilters(string states= "All", string counties= "All", string catalogItems= "All")
    {
      switch (states)
      {
        case "All":
          break;
        case "OneState":
          _alertsPage.ClickStatesComboBox();
          _alertsPage.ClickById("item-1");
          _alertsPage.ClickAlertSetupDescription();                 // click away to close Filter-States drop-down
          break;
        case "MultipleStates":
          _alertsPage.ClickStatesComboBox();
          _alertsPage.ClickById("item-1");
          _alertsPage.ClickById("item-2");
          _alertsPage.ClickAlertSetupDescription();
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }

      switch (counties)
      {
        case "All":
          break;
        case "OneCounty":
          _alertsPage.ClickCountiesComboBox();
          _alertsPage.ClickById("item-1");
          _alertsPage.ClickAlertSetupDescription();                 // click away to close Filter-States drop-down
          break;
        case "MultipleCounties":
          _alertsPage.ClickCountiesComboBox();
          _alertsPage.ClickById("item-1");
          _alertsPage.ClickById("item-2");
          _alertsPage.ClickAlertSetupDescription();
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }

      switch (catalogItems)
      {
        case "All":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT All catalog items
          _alertsPage.ClickCatalogsSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();                 // click away to close Catalog-items drop-down
          break;
        case "oneItem":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT 1 catalog item
          _alertsPage.ClickCatalogsSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();
          break;
        case "multipleItems":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT multiple catalog items
          _alertsPage.ClickCatalogsSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();
          break;
        case "oneItemGroup":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT parent checkbox for 1 group of catalog items
          _alertsPage.ClickCatalogsSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();
          break;
        case "multipleItemGroups":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT parent checkbox for multiple groups of catalog items
          _alertsPage.ClickCatalogsSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }
    }

    public string NotificationEnddate(string notifEnddate)
    {
      string newEndDate = "";

      switch (notifEnddate)
      {
        case "default":
          newEndDate = _alertsPage.ReturnNotificationEndDatePg3();
          break;
        case "UpdatedEndDate":
          newEndDate = _alertsPage.ReturnNotificationEndDatePg3();
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }
      return newEndDate;
    }

    public string EmailAddresses(string email)
    {
      string newEmail = "";

      switch (email)
      {
        case "default":            
          newEmail = _alertsPage.ReturnNotificationEmailAddresses();
          break;
        case "AddOneEmail":
          _alertsPage.AddEmailAddress("test123@abc.com");
          newEmail = _alertsPage.ReturnNotificationEmailAddresses();
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }
      return newEmail;
    }

    #endregion

  }
}
