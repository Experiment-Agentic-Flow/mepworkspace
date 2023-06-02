using analyticsPortal_e2e.Pages;
using iText.Barcodes.Dmcode;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class AlertsHelper
  {
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private readonly UICommonPage _uICommonPage;
    private readonly HomePage _homePage;
    private readonly ReportsPage _reportsPage;
    private readonly ContactsPage _contactsPage;
    private readonly AlertsPage _alertsPage;
    private readonly HelpPage _helpPage;
    private ITestOutputHelper _output;
    private readonly DataHelper _dataHelper;
    private readonly ModusPageHelper _modusPageHelper;

    public AlertsHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _uICommonPage = new UICommonPage(_webDriverManager);
      _homePage = new HomePage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _contactsPage = new ContactsPage(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _helpPage = new HelpPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _modusPageHelper = new ModusPageHelper(_webDriverManager, output);
      _output = output;
    }

    #region Create Methods

   // _estimateHelper.CreateEstimate(       
   //             _estimateSetUp.ScenarioRegionIndustry,
   //             createEstimateName, estimateId,
   //             _estimateSetUp.Estimate.Status["draft"],
   //             _estimateSetUp.Estimate.BidDateTime,
   //             _estimateSetUp.Estimate.ContentLanguage["french"],
   //             _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
   //             _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]
   //             );
   

  public void AddNewAlertSearch(string frequency, string filtersStateCounty= "All", string filtersCatalog= "All", 
    string notifEndDate= "Default", string email= "Default")
    {
      //summaryPageSettings = _dataHelper.GetAlertsItemSearch("ItemSearchPage4");
      _alertsPage.SelectItemSearchRadioButton();
      SelectFrequency(frequency);    // SELECT BY frequency
      _output.WriteLine("-- new");
      //Assert.True(Convert.ToBoolean(_alertsPage.IsTriggerCountDisabled()));         // when TRUE, this field is disabled       // select by count value if freq = count
      //Assert.True(Convert.ToBoolean(_alertsPage.IsDateRangeDisabled()));            // when TRUE, this field is disabled       // select by dateRange value if freq = count
      _output.WriteLine("-- new ItemSearch Daily: Page 1 complete");
      _alertsPage.ClickPage1NextButton();
      _alertsPage.WaitForGettingFiltersModalToBeVisible();                              // Page 2
      _alertsPage.WaitForGettingFiltersModalToClose();
      Assert.True(_alertsPage.Page2TextAtTop());
      SelectFilters(filtersStateCounty, filtersCatalog);               // SELECT All catalog items,  SELECT All states, counties BY filters value

      string stateText = _alertsPage.ReturnFiltersStateText();
      string countiesText = _alertsPage.ReturnFiltersCountiesText();
      string catalogItems = _alertsPage.ReturnFiltersCatalogText();
      _output.WriteLine("-- Page2: States= {0},  Counties= {1}", stateText, countiesText);
      _output.WriteLine("-- Page2: Catalog items: {0}", catalogItems);
      _alertsPage.ClickPage2NextButton();
      _output.WriteLine("-- new ItemSearch Daily alert - Page 3 started");              // Page 3
      Assert.True(_alertsPage.Page3TextAtTop());
      _alertsPage.EnterAlertName("TEST new ItemSearch Alert, entered " + _modusPageHelper.CurrentDateTime());     // ENTER AlertName BY name value
      string alertName = _alertsPage.ReturnAlertNamePg3();
      string endDate = NotificationEnddate(notifEndDate);                                          // SELECT BY notifEndDate value
      //string defaultEmailNotification = _alertsPage.ReturnNotificationEmailAddresses();
      string emailNotification = EmailAddresses("test123@abc.com");                             // SELECT BY email value
      _output.WriteLine("-- Page3: default End date= {0}, email= {1}", endDate, emailNotification);
      _alertsPage.ClickPage3NextButton();
      _waitHelper.PowerNap("small");
      Assert.True(_alertsPage.Page4TextAtTop());                                       // Page 4
      //SummaryPageValidations();
      //SubmitAlert();
    }


    #endregion


    #region Other Methods

    public void SelectFrequency(string frequency)
    { 
      switch (frequency)
      {
        case "daily":
          _alertsPage.SelectDailyRadioButton();
          break;
        case "weekly":
          _alertsPage.SelectWeeklyRadioButton();
          break;
        case "monthly":
          _alertsPage.SelectMonthlyRadioButton();
          break;
        case "count":
          _alertsPage.SelectCountRadioButton();
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }
    }

    public void SelectFilters(string statesCounties, string catalogItems)
    {
      switch (statesCounties)
      {
        case "All":
          _alertsPage.SelectDailyRadioButton();
          break;
        case "oneState":
          _alertsPage.SelectWeeklyRadioButton();
          break;
        case "multipleStates":
          _alertsPage.SelectMonthlyRadioButton();
          break;
        default:
          _output.WriteLine("Invalid selection");
          break;
      }
      switch (catalogItems)
      {
        case "All":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT All catalog items
          _alertsPage.ClickFiltersSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();                 // click away to close Catalog-items drop-down
          break;
        case "oneItem":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT 1 catalog item
          _alertsPage.ClickFiltersSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();
          break;
        case "multipleItems":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT multiple catalog items
          _alertsPage.ClickFiltersSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();
          break;
        case "oneItemGroup":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT parent checkbox for 1 group of catalog items
          _alertsPage.ClickFiltersSelectAllButton();
          _alertsPage.ClickAlertSetupDescription();
          break;
        case "multipleItemGroups":
          _alertsPage.ClickFiltersCatalogComboxBox();               // SELECT parent checkbox for multiple groups of catalog items
          _alertsPage.ClickFiltersSelectAllButton();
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
        case "Default":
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
        case "Default":
                        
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
