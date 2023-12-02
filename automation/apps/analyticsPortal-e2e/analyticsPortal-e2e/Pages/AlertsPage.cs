using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;

namespace analyticsPortal_e2e.Pages
{
  internal class AlertsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public AlertsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    #region By Locators for Modals and Alerts page

    private By _byAddNewButton = By.Id("alertsButtonAddNew");
    private By _byAlertCloseButton = By.Id("alertButtonClose");
    private By _byAlertCreatedToastMsg = By.CssSelector("div.hot-toast-message > div > dynamic-view > div");
    private By _byAlertDeleteButton = By.Id("alertButtonDelete");
    private By _byAlertDetailProductsDropdown = By.CssSelector("#alertDetailsCatalogs #dropdown-basic > li > a");
    private By _byAlertDetailsAdfilters = By.Id("alertDetailsAdFilters");
    private By _byAlertDetailsCatalogs = By.Id("alertDetailsCatalogs");
    private By _byAlertDetailsCatalogsButton = By.CssSelector("#button-basic\\ alertDetailsButtonCatalogs");
    private By _byAlertDetailsCatalogsText = By.CssSelector("#alertDetailsCatalogs > div");
    private By _byAlertDetailsDateRange = By.Id("alertDetailsDateRange");
    private By _byAlertDetailsEmail = By.Id("alertDetailsEmails");
    private By _byAlertDetailsEmailButton = By.CssSelector("#button-basic\\ alertDetailsButtonEmails");
    private By _byAlertDetailsEnddate = By.Id("alertDetailsEndDate");
    private By _byAlertDetailsMonitor = By.Id("alertDetailsMonitoring");
    private By _byAlertDetailsRegions = By.Id("alertDetailsRegions");
    private By _byAlertDetailsRegionsDropdown = By.CssSelector("a.dropdown - item");
    private By _byAlertDetailsTrigger = By.Id("alertDetailsTrigger");
    private By _byAlertEditButton = By.Id("alertButtonEdit");
    private By _byAlertsPageTitleTextMFG = By.CssSelector("div > h4");
    private By _byAlertsPageTitleTextMFGbasic = By.CssSelector("div > h1");
    //private By _byDataLoadingModal = By.Id("dataLoadingModal");
    private By _ByDeleteModalDeleteButton = By.CssSelector("app-confirm-delete button.btn-primary");
    private By _byGettingAlertsModal = By.CssSelector("div.progress-container > img[alt='Loading Animation']");
    private By _byLeftPanelAlertsList = By.Id("list-group");
    private By _byRightPanelAlertStandardDescription = By.Id("alertTextSetup");
    private By _byRightPanelSelectedAlertName = By.Id("alertName");
    private By _byRightPanelTitle = By.Id("alertsHeader");
    private By _bySubmittingAlertModal = By.CssSelector("app-spinner > div.modal-progress");
    private By _byTextElementGettingAlertsModal = By.CssSelector("p.card-caption");

    #endregion By Locators for Modals and Alerts page

    #region By Locators Page1

    private By _byAdClickRadioButton = By.Id("alertSetupMonitorAdClicks");
    private By _byAdImpressionRadioButton = By.Id("alertSetupMonitorAdImpressions");
    private By _byAlertSetupDescription = By.Id("alertSetupDescription");
    private By _byDailyRadioButton = By.Id("alertSetupTriggerDaily");
    private By _byItemSearchRadioButton = By.Id("alertSetupMonitorSearch");
    private By _byMonthlyRadioButton = By.Id("alertSetupTriggerMonthly");
    private By _byPage1NextButton = By.Id("alertSetupNext1");
    private By _byPageNumberText = By.CssSelector("#alertSetupStep > em");
    private By _byTriggerCount = By.Id("alertSetupInputCount");
    private By _byTriggerCountRadioButton = By.Id("alertSetupTriggerCount");
    private By _byTriggerDateRange = By.Id("alertSetupDateRange");
    private By _byWeeklyRadioButton = By.Id("alertSetupTriggerWeekly");

    #endregion By Locators Page1

    #region By Locators Page2

    private By _byAdPageAllAds = By.Id("alertSetupAdsPage");
    private By _byAdsFirstCheckbox = By.Id("alertSetupAdsCheckbox0");
    private By _byAdsSecondCheckbox = By.Id("alertSetupAdsCheckbox1");
    private By _byCatalogFieldAllItems = By.CssSelector("#alertSetupInputCatalogs > div > div");
    private By _byCatalogFieldClearButton = By.CssSelector("#alertSetupInputCatalogs > div > span[title= 'Clear all']");
    private By _byCatalogFirstItemCheckbox = By.Id("item-0");
    private By _byCatalogSecondItemCheckbox = By.Id("item-1");
    private By _byFiltersCatalogComboBox = By.CssSelector("div > div[role= 'combobox']:nth-child(2) > input");
    private By _byFiltersCatalogPage2 = By.CssSelector("#step-2 div:nth-child(7) > ng-select div.ng-value-container");
    private By _byFiltersCountiesField = By.CssSelector("#alertSetupInputCounties > div > div > div > span");
    private By _byFiltersCountiesPage2 = By.CssSelector("#step-2 div:nth-child(5) > ng-select div.ng-value-container");
    private By _byFiltersSelectAllButton = By.Id("alertSetupSelectAllCatalogs");
    private By _byFiltersStatePage2 = By.CssSelector("#step-2 div:nth-child(3) > ng-select div.ng-value-container");
    private By _byPage2NextButton = By.Id("alertSetupNext2");

    #endregion By Locators Page2

    #region By Locators Page3

    private By _byAlertNameTextPg3 = By.Id("alertSetupInputName");
    private By _byEmailNotificationAddEmail = By.CssSelector("#alertSetupSelectEmailSharing > div > div > div.ng-input > input");
    private By _byEmailNotificationTextBox = By.Id("alertSetupSelectEmailSharing");
    private By _byNotificationEnddatePg3 = By.Id("alertSetupInputEndDate");
    private By _byNotificationEnddateTextBox = By.CssSelector("#step-3 > div > form > div > div > div:nth-child(2)");
    private By _byPage3NextButton = By.Id("alertSetupNext3");

    #endregion By Locators Page3

    #region By Locators Page4

    private By _byPage4BackButton = By.Id("alertSetupBack4");
    private By _byPage4NumberText = By.CssSelector("#alertSetupStep");
    private By _bySubmitButton = By.Id("alertSetupSubmit");
    private By _bySummaryAdClicksRadioButton = By.Id("alertSetupSummaryMonitorAdClicks");
    private By _bySummaryAdImpressionsRadioButton = By.Id("alertSetupSummaryMonitorAdImpressions");
    private By _bySummaryAlertName = By.Id("alertSetupSummaryName");
    private By _bySummaryDailyRadioButton = By.Id("alertSetupSummaryTriggerDaily");
    private By _bySummaryEmail = By.Id("alertSetupSummaryEmail");
    private By _bySummaryEndDate = By.Id("alertSetupSummaryEndDate");
    private By _bySummaryFiltersCatalogs = By.Id("alertSetupSummaryCatalogs");
    private By _bySummaryFiltersCounties = By.Id("alertSetupSummaryCounties");
    private By _bySummaryFiltersStates = By.Id("alertSetupSummaryStates");
    private By _bySummaryItemSearchRadioButton = By.Id("alertSetupSummaryMonitorSearch");
    private By _bySummaryNumberOfAds = By.Id("ads-selection");
    private By _bySummaryWeeklyRadioButton = By.Id("alertSetupSummaryTriggerWeekly");

    #endregion By Locators Page4

    #region Methods for Modals

    public void ClickById(string elementId) => ActionsHelper.Click(By.Id(elementId));

    public void WaitForAlertCreatedToastMsgToBeVisible() => ActionsHelper.IsElementTextPresent(_byAlertCreatedToastMsg, "Alert successfully created!");

    public void WaitForAlertSavedToastMsgToBeVisible() => ActionsHelper.IsElementTextPresent(_byAlertCreatedToastMsg, "Alert changes saved!");

    //public void WaitForDataLoadingModalToBeVisible(string text) => ActionsHelper.IsElementTextPresent(_byDataLoadingModal, text);

    //public void WaitForDataLoadingModalToClose() => ActionsHelper.IsElementInvisible(_byDataLoadingModal);

    public void WaitForGettingAlertsModalToBeVisible() => ActionsHelper.IsElementTextPresent(_byTextElementGettingAlertsModal, "Getting Alerts...");

    public void WaitForGettingAlertsModalToClose() => ActionsHelper.IsElementInvisible(_byGettingAlertsModal);

    public void WaitForGettingFiltersModalToBeVisible() => ActionsHelper.IsElementTextPresent(_byTextElementGettingAlertsModal, "Getting Filters...");

    public void WaitForGettingFiltersModalToClose() => ActionsHelper.IsElementInvisible(_byTextElementGettingAlertsModal);

    public void WaitForSubmittingAlertModalToBeVisible() => ActionsHelper.IsElementTextPresent(_bySubmittingAlertModal, "Submitting Alert...");

    public void WaitForSubmittingAlertModalToClose() => ActionsHelper.IsElementInvisible(_bySubmittingAlertModal);

    public void WaitForToastMsgToBeVisible(string text) => ActionsHelper.IsElementTextPresent(_byAlertCreatedToastMsg, text);

    public void WaitForToastMsgToClose() => ActionsHelper.IsElementInvisible(_byAlertCreatedToastMsg);

    #endregion Methods for Modals

    #region Methods for Alerts page

    public string CaptureAlertAdFilters() => ActionsHelper.ReturnText(_byAlertDetailsAdfilters);

    public string CaptureAlertCatalogs() => ActionsHelper.ReturnText(_byAlertDetailsCatalogs);

    public string CaptureAlertDateRange() => ActionsHelper.ReturnText(_byAlertDetailsDateRange);

    public string CaptureAlertEmails() => ActionsHelper.ReturnText(_byAlertDetailsEmail);

    public string CaptureAlertEnddate() => ActionsHelper.ReturnText(_byAlertDetailsEnddate);

    public string CaptureAlertMonitor() => ActionsHelper.ReturnText(_byAlertDetailsMonitor);

    public string CaptureAlertName() => ActionsHelper.ReturnText(_byRightPanelSelectedAlertName);

    public string CaptureAlertRegions() => ActionsHelper.ReturnText(_byAlertDetailsRegions);

    public string CaptureAlertsList() => ActionsHelper.ReturnText(_byLeftPanelAlertsList);

    public string CaptureAlertTrigger() => ActionsHelper.ReturnText(_byAlertDetailsTrigger);

    public void ClickAddNewButton() => ActionsHelper.Click(_byAddNewButton);

    public void ClickAlertCloseButton() => ActionsHelper.Click(_byAlertCloseButton);

    public void ClickAlertDeleteButton() => ActionsHelper.Click(_byAlertDeleteButton);

    public void ClickAlertEditButton() => ActionsHelper.Click(_byAlertEditButton);

    public void ClickAlertEmailsButton() => ActionsHelper.Click(_byAlertDetailsEmailButton);

    public void ClickAlertProductsDropdownBtn() => ActionsHelper.Click(_byAlertDetailsCatalogsButton);

    public void ClickAlertSetupDescription() => ActionsHelper.Click(_byAlertSetupDescription);

    public void ClickDeleteButtonDeleteModal() => ActionsHelper.Click(_ByDeleteModalDeleteButton);

    public string ReturnProductsText() => ActionsHelper.ReturnText(_byAlertDetailProductsDropdown);

    #endregion Methods for Alerts page

    #region Methods for Page1

    public void ClickPage1NextButton() => ActionsHelper.Click(_byPage1NextButton);

    public string IsDateRangeDisabled() => ActionsHelper.ReturnAttributeValue(_byTriggerDateRange, "Disabled");

    public bool IsElementSelected(string element) => ActionsHelper.ReturnIsElementSelected(By.Id(element));

    public string IsTriggerCountDisabled() => ActionsHelper.ReturnAttributeValue(_byTriggerCount, "Disabled");

    public void SelectAdClickRadioButton() => ActionsHelper.Click(_byAdClickRadioButton);

    public void SelectAdImpressionRadioButton() => ActionsHelper.Click(_byAdImpressionRadioButton);

    public void SelectCountRadioButton() => ActionsHelper.Click(_byTriggerCountRadioButton);

    public void SelectDailyRadioButton() => ActionsHelper.Click(_byDailyRadioButton);

    public void SelectItemSearchRadioButton() => ActionsHelper.Click(_byItemSearchRadioButton);

    public void SelectMonthlyRadioButton() => ActionsHelper.Click(_byMonthlyRadioButton);

    public void SelectWeeklyRadioButton() => ActionsHelper.Click(_byWeeklyRadioButton);

    #endregion Methods for Page1

    #region Methods for Page2

    public void CatalogsSelectFirstItemCheckbox() => ActionsHelper.Click(_byCatalogFirstItemCheckbox);

    public void CatalogsSelectSecondItemCheckbox() => ActionsHelper.Click(_byCatalogSecondItemCheckbox);

    public void ClickCatalogFieldClearButton() => ActionsHelper.Click(_byCatalogFieldClearButton);

    public void ClickCatalogsSelectAllButton() => ActionsHelper.Click(_byFiltersSelectAllButton);

    public void ClickCountiesComboBox() => ActionsHelper.Click(_byFiltersCountiesPage2);

    public void ClickFiltersCatalogComboxBox() => ActionsHelper.Click(_byFiltersCatalogComboBox);

    public void ClickPage2NextButton() => ActionsHelper.Click(_byPage2NextButton);

    public void ClickStatesComboBox() => ActionsHelper.Click(_byFiltersStatePage2);

    public bool Page2TextAtTop() => ActionsHelper.IsElementTextPresent(_byPageNumberText, "Step 2 of 4");

    public string ReturnCountAllAds() => ActionsHelper.ReturnText(_byAdPageAllAds);

    public string ReturnSelectedCatalogItems() => ActionsHelper.ReturnText(_byCatalogFieldAllItems);

    public void SelectAdsFirstCheckbox() => ActionsHelper.Click(_byAdsFirstCheckbox);

    public void SelectAdsSecondCheckbox() => ActionsHelper.Click(_byAdsSecondCheckbox);

    #endregion Methods for Page2

    #region Methods for Page3

    public void ClickPage3NextButton() => ActionsHelper.Click(_byPage3NextButton);

    public bool Page3TextAtTop() => ActionsHelper.IsElementTextPresent(_byPageNumberText, "Step 3 of 4");

    public string ReturnNotificationEmailAddresses() => ActionsHelper.ReturnText(_byEmailNotificationTextBox);

    public string ReturnNotificationEndDatePg3() => ActionsHelper.ReturnAttributeValue(_byNotificationEnddatePg3, "value");

    #endregion Methods for Page3

    #region Methods for Page4

    public void ClickSubmitBtn() => ActionsHelper.Click(_bySubmitButton);

    public string GetSummaryAlertnameText() => ActionsHelper.ReturnAttributeValue(_bySummaryAlertName, "value");

    public string GetSummaryCatalogsText() => ActionsHelper.ReturnAttributeValue(_bySummaryFiltersCatalogs, "value");

    public string GetSummaryCountiesText() => ActionsHelper.ReturnAttributeValue(_bySummaryFiltersCounties, "value");

    public string GetSummaryEmails() => ActionsHelper.ReturnText(_bySummaryEmail);

    public string GetSummaryNotifEndDateText() => ActionsHelper.ReturnAttributeValue(_bySummaryEndDate, "value");

    public string GetSummaryNumberOfAds() => ActionsHelper.ReturnAttributeValue(_bySummaryNumberOfAds, "value");

    public string GetSummaryStatesText() => ActionsHelper.ReturnAttributeValue(_bySummaryFiltersStates, "value");

    public void MoveToSubmitBtn() => ActionsHelper.MoveToElement(_bySubmitButton);

    public bool Page4TextAtTop() => ActionsHelper.IsElementTextPresent(_byPage4NumberText, "Step 4 of 4");

    public bool SummaryMonitorAdImpressions() => ActionsHelper.ReturnIsElementSelected(_bySummaryAdImpressionsRadioButton);

    public bool SummaryMonitorItemSearch() => ActionsHelper.ReturnIsElementSelected(_bySummaryItemSearchRadioButton);

    #endregion Methods for Page4

    #region Wait and Other Methods

    public void AddEmailAddress(string addEmail)
    {
      ActionsHelper.Click(_byEmailNotificationAddEmail);
      ActionsHelper.SendKeys(_byEmailNotificationAddEmail, addEmail + Keys.Enter);
    }

    public void AlertsPageClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byRightPanelTitle));          // text:  Alerts Setup
    }

    public void EnterAlertName(string name)
    {
      ActionsHelper.Click(_byAlertNameTextPg3);
      ActionsHelper.Clear(_byAlertNameTextPg3);
      ActionsHelper.SendKeys(_byAlertNameTextPg3, name);
    }

    public void EnterTriggerCount(int count)
    {
      ActionsHelper.Click(_byTriggerCount);
      ActionsHelper.SendKeys(_byTriggerCount, count.ToString());
    }

    public bool IsAlertsPageDisplayed(string user)
    {
      bool isDisplayed = false;

      try
      {
        if (user == "AlertsMFG")
        {
          AlertsPageClickableWait();
          isDisplayed = ActionsHelper.IsElementTextPresent(_byAlertsPageTitleTextMFG, "Alerts");
        }
        else if (user == "AlertsMFGbasic")
        {
          isDisplayed = ActionsHelper.IsElementTextPresent(_byAlertsPageTitleTextMFGbasic, "Alerts");
        }
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    #endregion Wait and Other Methods
  }
}
