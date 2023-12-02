using analyticsPortal_e2e.Pages;
using analyticsPortal_e2e.Steps;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;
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
    private readonly CAPageHelper _modusPageHelper;
    private readonly UICommonPage _uiCommon;

    public AlertsHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _modusPageHelper = new CAPageHelper(_webDriverManager, output);
      _uiCommon = new UICommonPage(_webDriverManager);
      _output = output;
    }

    #region Create Methods  

    public SummaryData AddNewAlertSearch(string testName, SummaryData summData)   // select all fields for creating the Alert
    {
      _alertsPage.SelectItemSearchRadioButton();
      SelectFrequency(summData.trigger);
      _alertsPage.ClickPage1NextButton();
      if (!testName.Contains("Edit")) {                                           // Page 2
        _alertsPage.WaitForGettingFiltersModalToBeVisible();
        _alertsPage.WaitForGettingFiltersModalToClose();
      }
      Assert.True(_alertsPage.Page2TextAtTop());
      SelectFilters(summData.filterStates, summData.filterCounties, summData.filterCatalogs);  // SELECT states, counties, catalog items
      string catalogItems = _alertsPage.ReturnSelectedCatalogItems();

      if (summData.filterCatalogs != "All")
      {
        Regex regx = new Regex(@"×\r\n");
        string[] catalogItemsArray = regx.Split(catalogItems);
        summData.filterCatalogs = catalogItemsArray.Length.ToString();
      }

      _alertsPage.ClickPage2NextButton();
      Assert.True(_alertsPage.Page3TextAtTop());                                 // Page 3
      summData.alertName = "ItemSearch " + testName + " entered " + _modusPageHelper.CurrentDateTime();
      _alertsPage.EnterAlertName(summData.alertName);
      summData.notificationEndDate = NotificationEnddate(summData.notificationEndDate);
      summData.emailAddresses = EmailAddresses(summData.emailAddresses);
      _alertsPage.ClickPage3NextButton();
      Assert.True(_alertsPage.Page4TextAtTop());                                 // Page 4
      SummaryData sps = SummaryPageItemSearch(summData.trigger);        // capture all values from Page4/Summary page
      return sps;
    }

    public SummaryData AddNewAlertAds(string testName, SummaryData summData)
    {
      if (summData.monitor == "AdImpression") _alertsPage.SelectAdImpressionRadioButton();
      else _alertsPage.SelectAdClickRadioButton();

      SelectFrequency(summData.trigger);
      _alertsPage.ClickPage1NextButton();
      Assert.True(_alertsPage.Page2TextAtTop());                                 // Page 2
      int numberAds = SelectAds(summData.ads);
      _alertsPage.ClickPage2NextButton();
      Assert.True(_alertsPage.Page3TextAtTop());                                 // Page 3
      summData.alertName = testName + " entered " + _modusPageHelper.CurrentDateTime();
      _alertsPage.EnterAlertName(summData.alertName);
      summData.notificationEndDate = NotificationEnddate(summData.notificationEndDate);
      summData.emailAddresses = EmailAddresses(summData.emailAddresses);
      _alertsPage.ClickPage3NextButton();
      Assert.True(_alertsPage.Page4TextAtTop());                                 // Page 4
      SummaryData sps = SummaryPageAdSettings(summData.trigger, numberAds);
      return sps;
    }

    public SummaryData SummaryPageItemSearch(string frequency)        // capture all values from Page4/Summary page
    {
      SummaryData summaryPageValues = new SummaryData
      {
        monitor = _alertsPage.SummaryMonitorItemSearch() ? "ItemSearchCount" : "not ItemSearch",
        trigger = (frequency == "Daily" && _alertsPage.SummaryMonitorItemSearch()) ? "Daily" : "Weekly",
        filterStates = _alertsPage.GetSummaryStatesText(),
        filterCounties = _alertsPage.GetSummaryCountiesText(),
        filterCatalogs = _alertsPage.GetSummaryCatalogsText(),
        alertName = _alertsPage.GetSummaryAlertnameText(),
        notificationEndDate = _alertsPage.GetSummaryNotifEndDateText(),
        emailAddresses = _alertsPage.GetSummaryEmails()
      };

      return summaryPageValues;
    }

    public SummaryData SummaryPageAdSettings(string frequency, int adQuantity)        // capture all values from Page4/Summary page
    {
      var numAdsSelected = _alertsPage.GetSummaryNumberOfAds();
      Assert.Equal(adQuantity, int.Parse(numAdsSelected));

      SummaryData summaryPageValues = new SummaryData
      {
        monitor = _alertsPage.SummaryMonitorAdImpressions() ? "AdImpression" : "AdClick",
        trigger = (frequency == "Daily") ? "Daily" : "Weekly",
        ads = numAdsSelected,
        alertName = _alertsPage.GetSummaryAlertnameText(),
        notificationEndDate = _alertsPage.GetSummaryNotifEndDateText(),
        emailAddresses = _alertsPage.GetSummaryEmails()
      };
      return summaryPageValues;
    }

    public void ValidateAlertSummaryPage(SummaryData results, string testName)
    {
      _waitHelper.PowerNap("small");
      IDictionary<string, string> jsonData = _dataHelper.ReadAlertsData(results.monitor, testName);  // read from JSON data file

      IDictionary<string, bool> validationDict = new Dictionary<string, bool>();
      validationDict.Add("Monitor", jsonData["Monitor"] == results.monitor);
      validationDict.Add("Trigger", jsonData["Trigger"] == results.trigger);

      if (jsonData["Monitor"] == "ItemSearchCount")
      {
        validationDict.Add("FilterStates", jsonData["FilterStates"] == results.filterStates);
        validationDict.Add("FilterCounties", jsonData["FilterCounties"] == results.filterCounties);
        if (jsonData["FilterCatalogs"] == "All") validationDict.Add("FilterCatalogs", jsonData["FilterCatalogs"] == results.filterCatalogs);
        else if (jsonData["FilterCatalogs"] == "one") validationDict.Add("FilterCatalogs", results.filterCatalogs == "1");
      }
      else
      {
        if (jsonData["Ads"] == "All") validationDict.Add("Ads", int.Parse(results.ads) > 0);
        else if (jsonData["Ads"] == "one") validationDict.Add("Ads", results.ads == "1");
        else if (jsonData["Ads"] == "two") validationDict.Add("Ads", results.ads == "2");
      }

      if (jsonData["AlertName"] == "default") validationDict.Add("AlertName", results.alertName.Contains(testName));

      if (jsonData["NotifEndDate"] == "default") validationDict.Add("NotifEndDate", results.notificationEndDate.Contains("/202"));

      if (jsonData["NotifEmail"] == "default") validationDict.Add("NotifEmail", results.emailAddresses.Contains("nibco@trimbleautomation.com"));

      foreach (var (key, value) in validationDict)
      {
        _output.WriteLine($" --- {key}: {value}");      // verify UI matches to expected values from JSON data file
        Assert.True(value);
      }
    }

    public void ValidateDisplayedAlert(SummaryData results, SummaryData newAlert) 
    {
      IDictionary<string, bool> validationDict = new Dictionary<string, bool>();
      validationDict.Add("Trigger", newAlert.trigger == results.trigger);

      if (results.monitor == "ItemSearchCount")
      {
        validationDict.Add("Monitor", newAlert.monitor.Contains("Search"));
        validationDict.Add("FilterStates", newAlert.filterStates == results.filterStates);      // filterCounties is combined w/ filterStates in Regions field
        if (results.filterCatalogs == "All") validationDict.Add("FilterCatalogs", results.filterCatalogs == newAlert.filterCatalogs);
        else if (results.filterCatalogs == "1") validationDict.Add("FilterCatalogs", newAlert.filterCatalogs.Length > 0);  // check if catalog # can be captured from newAlert.DONE
      }
      else
      {
        validationDict.Add("Monitor", newAlert.monitor.Contains("Ad"));
        if (results.ads == "1") validationDict.Add("Ads", newAlert.ads.Contains("Single Ad"));
        else validationDict.Add("Ads", newAlert.ads.Contains("Multiple Ads"));
      }

      validationDict.Add("AlertName", newAlert.alertName == results.alertName);

      validationDict.Add("NotifEnddate", newAlert.notificationEndDate == results.notificationEndDate);
      validationDict.Add("Email", newAlert.emailAddresses == results.emailAddresses); 
      if (results.trigger != "Count")  validationDict.Add("dateRange", results.dateRange is null && newAlert.dateRange.Length > 0);

      foreach (var (key, value) in validationDict)
      {
        _output.WriteLine($" --- {key}: {value}");      // verify UI matches to expected values from input data
        Assert.True(value);
      }
    }


    public void SubmitAlert(string alertAction)
    {
      if (alertAction == "create")
      {
        _alertsPage.MoveToSubmitBtn();
        _alertsPage.ClickSubmitBtn();
        _alertsPage.WaitForSubmittingAlertModalToBeVisible();
        _alertsPage.WaitForSubmittingAlertModalToClose();
        _alertsPage.WaitForAlertCreatedToastMsgToBeVisible();
      }
      else if (alertAction == "edit")
      {
        _alertsPage.MoveToSubmitBtn();
        _alertsPage.ClickSubmitBtn();
        _alertsPage.WaitForSubmittingAlertModalToBeVisible();
        _alertsPage.WaitForSubmittingAlertModalToClose();
        _alertsPage.WaitForAlertSavedToastMsgToBeVisible();
      }
      else
      {
        _alertsPage.ClickAlertDeleteButton();
        _alertsPage.ClickDeleteButtonDeleteModal();
        _uiCommon.WaitForDataLoadingModalToBeVisible("Deleting Alert...");
        _uiCommon.WaitForDataLoadingModalToClose();
        _alertsPage.WaitForToastMsgToBeVisible("Alert deleted.");
      }
      _alertsPage.WaitForToastMsgToClose();
      return;
    }

    #endregion

    #region Other Methods

    public string SelectTestname(string states = "", string counties = "", string catalogItems = "", string trigger = "", string alertType = "", string ads = "")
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

    private void SelectFrequency(string frequency)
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

    private int SelectAds(string adQuantity)
    {
      if (adQuantity == "All")
      {
        Regex regx = new Regex(@"\r\n");
        string[] adCountArray = regx.Split(_alertsPage.ReturnCountAllAds());
        int count = adCountArray.Length / 2;

        for (int i = 0; i < count; i++)
        {
          _alertsPage.ClickById("alertSetupAdsCheckbox" + i);
        }
        return count;
      }
      else if (adQuantity == "one")
      {
        _alertsPage.SelectAdsFirstCheckbox();
        return 1;
      }
      else
      {
        bool test = _alertsPage.IsElementSelected("alertSetupAdsCheckbox0");
        if (!test) _alertsPage.SelectAdsFirstCheckbox();
        _alertsPage.SelectAdsSecondCheckbox();
        return 2;
      }
    }

    private void SelectFilters(string states = "All", string counties = "All", string catalogItems = "All")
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
          _alertsPage.ClickAlertSetupDescription();              // click away to close Filter-States drop-down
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

      string selected = _alertsPage.ReturnSelectedCatalogItems();
      switch (catalogItems)
      {
        case "All":
          _alertsPage.ClickFiltersCatalogComboxBox();           // SELECT All catalog items
          _alertsPage.ClickCatalogsSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();             // click away to close Catalog-items drop-down
          break;
        case "one":
          if (selected.Length > 0) _alertsPage.ClickCatalogFieldClearButton();      // If items are currently selected, clear the catalog items
          _alertsPage.ClickFiltersCatalogComboxBox();           // SELECT 1 catalog item
          _alertsPage.CatalogsSelectSecondItemCheckbox();
          _alertsPage.ClickAlertSetupDescription();
          break;
        case "oneItemGroup":
          if (selected.Equals("")) { _alertsPage.ClickFiltersCatalogComboxBox(); } else { _alertsPage.ClickCatalogFieldClearButton(); }
          _alertsPage.ClickFiltersCatalogComboxBox();           // SELECT parent checkbox for 1st group of catalog items
          _alertsPage.CatalogsSelectFirstItemCheckbox();
          _alertsPage.ClickAlertSetupDescription();
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }
    }

    private string NotificationEnddate(string notifEnddate)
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

    private string EmailAddresses(string email)
    {
      string newEmail = "";
      switch (email)
      {
        case "default":
          newEmail = _alertsPage.ReturnNotificationEmailAddresses();
          break;
        case "AddOneEmail":
          _alertsPage.AddEmailAddress("test123@test123.net");
          newEmail = _alertsPage.ReturnNotificationEmailAddresses();
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }
      return newEmail;
    }

    public void SelectAlert(string alertName)
    {
      Regex regx = new Regex(@"\r\nnotifications");
      string temp = _alertsPage.CaptureAlertsList();
      string[] adCountArray = regx.Split(temp);
      int position = 100;
      for (int a = 0; a < adCountArray.Length; a++)
      {
        if (adCountArray[a].Contains(alertName))
        {
          position = a;
        }
      }
      _alertsPage.ClickById("alertsListItem" + position.ToString());
    }

    public SummaryData CaptureAlertSettings(string alertType, string alertName)
    {
      _alertsPage.ClickAlertEmailsButton();
      string emailTemp = _alertsPage.CaptureAlertEmails();  

      SummaryData _newAlert = new SummaryData
      {
        alertName = _alertsPage.CaptureAlertName(),
        trigger = _alertsPage.CaptureAlertTrigger(),
        notificationEndDate = _alertsPage.CaptureAlertEnddate(),
        monitor = _alertsPage.CaptureAlertMonitor(),
        dateRange = _alertsPage.CaptureAlertDateRange(),
        emailAddresses = emailTemp.Replace("Recipients\r\n", ""),
      };
   
      if (alertType.Contains("Search"))
      {
        _newAlert.filterCatalogs = _alertsPage.CaptureAlertCatalogs();
        _newAlert.filterStates = _alertsPage.CaptureAlertRegions();
        if(_newAlert.filterCatalogs != "All")
        {
          _alertsPage.ClickAlertProductsDropdownBtn();
          _newAlert.filterCatalogs = _alertsPage.ReturnProductsText();
        }
      }
      else
      {
        _newAlert.ads = _alertsPage.CaptureAlertAdFilters();
      }
      return _newAlert;

    }

    #endregion
  }
}
