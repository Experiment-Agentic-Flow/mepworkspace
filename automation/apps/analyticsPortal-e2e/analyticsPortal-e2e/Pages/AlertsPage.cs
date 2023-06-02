using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;

namespace analyticsPortal_e2e.Pages
{
  class AlertsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public AlertsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    #region By Locators

    private By _byGettingAlertsModal = By.CssSelector("div.progress-container > img[alt='Loading Animation']");
    private By _byTextElementGettingAlertsModal = By.CssSelector("p.card-caption");
    private By _bySubmittingAlertModal = By.CssSelector("app-spinner > div.modal-progress");    // text= 'Submitting alert...'
    private By _byAlertCreatedToastMsg = By.CssSelector("div.hot-toast-message > div > dynamic-view > div");   // text= 'Alert Successfully created!'
    private By _byAlertsPageTitleTextMFG = By.CssSelector("div > h4");                        
    private By _byAlertsPageTitleTextMFGbasic = By.CssSelector("div > h1");                   
    private By _byAlertsRightPanelTitle = By.Id("alerts-default-header");
    private By _byAddNewButton = By.Id("alertsButtonAddNew");
    private By _byAlertSetupDescription = By.Id("alertSetupDescription");       // ~~~~~~~~~ Page 1
    private By _byPageNumberText = By.CssSelector("#alertSetupStep > em");    
    private By _byPage4NumberText = By.CssSelector("#alertSetupStep");
    private By _byItemSearchRadioButton = By.Id("alertSetupMonitorSearch");
    private By _byDailyRadioButton = By.Id("alertSetupTriggerDaily");
    private By _byWeeklyRadioButton = By.Id("alertSetupTriggerWeekly");
    private By _byMonthlyRadioButton = By.Id("alertSetupTriggerMonthly");
    private By _byTriggerCountRadioButton = By.Id("alertSetupTriggerCount");
    private By _byTriggerCount = By.Id("alertSetupInputCount");
    private By _byDateRange = By.Id("alertSetupDateRange");
    private By _byPage1NextButton = By.Id("alertSetupNext1");
    private By _byFiltersCatalogComboBox = By.CssSelector("div > div[role= 'combobox']:nth-child(2) > input");    //  ~~~~~~~~~ Page 2
    private By _byFiltersSelectAllButton = By.Id("alertSetupSelectAllCatalogs");
    private By _byAlertState = By.Id("alertSetupInputState");
    private By _byFiltersStatePage2 = By.CssSelector("#step-2 div:nth-child(3) > ng-select div.ng-value-container");  // updated
    // By.CssSelector("#step-2 > div > form > div > div > div > div:nth-child(3) > ng-select > div > div > div.ng-value > span");
    private By _byFiltersCountiesPage2 = By.CssSelector("#step-2 div:nth-child(5) > ng-select div.ng-value-container"); // updated
    //By.CssSelector("#step-2 > div > form > div > div > div > div:nth-child(5) > ng-select > div > div > div.ng-value > span");
    private By _byFiltersCatalogPage2 = By.CssSelector("#step-2 div:nth-child(7) > ng-select div.ng-value-container");  // updated
      //By.CssSelector("#step-2 > div > form > div > div > div > div:nth-child(7) > ng-select > div > div");

    private By _byPage2NextButton = By.Id("alertSetupNext2");
    private By _byAlertNameTextPg3 = By.Id("alertSetupInputName");                               // ~~~~~~~~~~~~  Page 3
    private By _byNotificationEnddatePg3 = By.Id("alertSetupInputEndDate");               // By.CssSelector("input#alertSetupInputEndDate");
    private By _byNotificationEnddateTextBox2 = By.CssSelector("#step-3 > div > form > div > div > div:nth-child(2)");
    private By _byEmailNotificationTextBox = By.Id("alertSetupSelectEmailSharing");
    private By _byEmailNotificationAddEmail = By.CssSelector("#alertSetupSelectEmailSharing > div > div > div.ng-input > input");
    private By _byPage3NextButton = By.Id("alertSetupNext3");
    private By _bySummaryItemSearchRadioButton = By.Id("alertSetupSummaryMonitorSearch");     // ~~~~~~~~~~~~  Page 4
    private By _bySummaryDailyRadioButton = By.Id("alertSetupSummaryTriggerDaily");
    private By _bySummaryFiltersStatesID = By.Id("alertSetupSummaryStates");
    private By _bySummaryFiltersCatalogsID = By.Id("alertSetupSummaryCatalogs");
    private By _bySummaryFiltersCountiesID = By.Id("alertSetupSummaryCounties");
    private By _bySummaryAlertNameID = By.Id("alertSetupSummaryName");
    private By _bySummaryEndDateID = By.Id("alertSetupSummaryEndDate");
    private By _bySummaryFiltersStates = By.CssSelector("form.setup-form > div > div > div:nth-child(3) > div:nth-child(2)");
    private By _bySummaryFiltersCounties = By.CssSelector("form.setup-form > div > div > div:nth-child(3) > div:nth-child(4) > div");
    private By _bySummaryFiltersCatalogs = By.CssSelector("form.setup-form > div > div > div:nth-child(3) > div:nth-child(6) > div");
    private By _bySummaryAlertName = By.CssSelector("#step-4 > div > form > div > div > div:nth-child(4) > div");
    private By _bySummaryEndDate = By.CssSelector("div.form-group > input[id='alertSetupSummaryEndDate']");
    private By _bySummaryEmail = By.Id("alertSetupSummaryEmail");
    private By _byPage4CancelButton = By.Id("alertSetupCancel4");
    private By _byPage4BackButton = By.Id("alertSetupBack4");
    private By _bySubmitButton = By.Id("alertSetupSubmit"); 
    public string ReturnFilterStateText => WebDriver.FindElement(_bySummaryFiltersStatesID).Text;

    IWebElement filterState => WebDriver.FindElement(_bySummaryFiltersStatesID);
    public string filterState2 => filterState.Text.ToString();
    IWebElement email2 => WebDriver.FindElement(_bySummaryEmail);
    public string emailString => email2.Text.ToString();

    //private By _bySummaryFiltersStates2 = By.Id("alertSetupSummaryStates");

    #endregion

    #region Methods
    public string GetSummaryStatesText() => ActionsHelper.ReturnAttributeValue(_bySummaryFiltersStates, "value");
    public string GetSummaryCountiesText() => ActionsHelper.ReturnAttributeValue(_bySummaryFiltersCountiesID, "value");
    public string GetSummaryStatesAttribute1() => ActionsHelper.ReturnAttributeValue(_bySummaryFiltersStatesID, "value");
    public string GetSummaryStatesAttribute2() => ActionsHelper.ReturnAttributeValue(_bySummaryFiltersStatesID, "value");
    public bool IsSummaryCountiesTextPresent() => ActionsHelper.IsElementTextPresent(_bySummaryFiltersCounties, "All");
    public string IsTriggerCountDisabled() => ActionsHelper.ReturnAttributeValue(_byTriggerCount, "Disabled");
    public string GetTriggerCount() => ActionsHelper.ReturnAttributeValue(_byTriggerCount, "value");
    public string IsDateRangeDisabled() => ActionsHelper.ReturnAttributeValue(_byDateRange, "Disabled");
    public string GetDateRangeText() => ActionsHelper.ReturnAttributeValue(_byDateRange, "value");
    //public string GetDateRange() => ActionsHelper.ReturnAttributeValue(_byDateRange, "value");
    public bool Rbutton(string elementId) => ActionsHelper.ReturnIsElementSelected(By.Id(elementId));
    public string Txt(string elementId) => ActionsHelper.ReturnText(By.Id(elementId));
    public void MoveToSubmitBtn() => ActionsHelper.MoveToElement(_bySubmitButton);
    public void ClickSubmitBtn() => ActionsHelper.Click(_bySubmitButton);
    public void ClickPage4BackBtn() => ActionsHelper.Click(_byPage4BackButton);

    //
    public void WaitForGettingAlertsModalToOpen() => ActionsHelper.IsElementVisible(_byGettingAlertsModal);
    public void WaitForGettingAlertsModalToClose() => ActionsHelper.IsElementInvisible(_byGettingAlertsModal);
    public void WaitForGettingAlertsModalToBeVisible() => ActionsHelper.IsElementTextPresent(_byTextElementGettingAlertsModal, "Getting Alerts...");
    public void WaitForGettingFiltersModalToBeVisible() => ActionsHelper.IsElementTextPresent(_byTextElementGettingAlertsModal, "Getting Filters...");
    public void WaitForGettingFiltersModalToClose() => ActionsHelper.IsElementInvisible(_byTextElementGettingAlertsModal);
    public void ClickAlertSetupDescription() => ActionsHelper.Click(_byAlertSetupDescription);
    public void WaitForSubmittingAlertModalToBeVisible() => ActionsHelper.IsElementTextPresent(_bySubmittingAlertModal, "Submitting Alert...");
    public void WaitoForSubmittingAlertModalToBeInvisible() => ActionsHelper.IsElementTextPresent(_bySubmittingAlertModal, "Submitting Alert...");
    public void WaitForSubmittingAlertModalToClose() => ActionsHelper.IsElementInvisible(_bySubmittingAlertModal);
    public void WaitForAlertCreatedToastMsgToBeVisible() => ActionsHelper.IsElementTextPresent(_byAlertCreatedToastMsg, "Alert successfully created!");
    public void WaitForAlertCreatedToastMsgToClose() => ActionsHelper.IsElementInvisible(_byAlertCreatedToastMsg);
    public bool Page2TextAtTop() => ActionsHelper.IsElementTextPresent(_byPageNumberText, "Step 2 of 4");
    public bool Page3TextAtTop() => ActionsHelper.IsElementTextPresent(_byPageNumberText, "Step 3 of 4");
    public bool Page4TextAtTop() => ActionsHelper.IsElementTextPresent(_byPage4NumberText, "Step 4 of 4");
    public void ClickAddNewButton() => ActionsHelper.Click(_byAddNewButton);
    public void SelectItemSearchRadioButton() => ActionsHelper.Click(_byItemSearchRadioButton);       // ~~~~~~~~~~ Page 1
    public void SelectDailyRadioButton() => ActionsHelper.Click(_byDailyRadioButton);
    public void SelectWeeklyRadioButton() => ActionsHelper.Click(_byWeeklyRadioButton);
    public void SelectMonthlyRadioButton() => ActionsHelper.Click(_byMonthlyRadioButton);
    public void SelectCountRadioButton() => ActionsHelper.Click(_byTriggerCountRadioButton);                    
    public void ClickPage1NextButton() => ActionsHelper.Click(_byPage1NextButton);
    public void ClickFiltersCatalogComboxBox() => ActionsHelper.Click(_byFiltersCatalogComboBox);    // ~~~~~~~~~~~ Page 2
    public string ReturnFiltersStateText() => ActionsHelper.ReturnText(_byFiltersStatePage2);

    public string ReturnFiltersCountiesText() => ActionsHelper.ReturnText(_byFiltersCountiesPage2);
    public string ReturnFiltersCatalogText() => ActionsHelper.ReturnText(_byFiltersCatalogPage2);
    public void ClickFiltersSelectAllButton() => ActionsHelper.Click(_byFiltersSelectAllButton);
    public void ClickPage2NextButton() => ActionsHelper.Click(_byPage2NextButton);
    public string ReturnAlertNamePg3() => ActionsHelper.ReturnAttributeValue(_byAlertNameTextPg3, "value");             //  ~~~~~  Page 3
    public string ReturnNotificationEndDatePg3() => ActionsHelper.ReturnAttributeValue(_byNotificationEnddatePg3, "value");     
    public string ReturnNotificationEndDate2() => ActionsHelper.ReturnText(_byNotificationEnddateTextBox2);
    public string ReturnNotificationEmailAddresses() => ActionsHelper.ReturnText(_byEmailNotificationTextBox);
    public void ClickPage3NextButton() => ActionsHelper.Click(_byPage3NextButton);
    public bool SummaryMonitorItemSearch() => ActionsHelper.ReturnIsElementSelected(_bySummaryItemSearchRadioButton);   //  ~~~~ Page 4
    public bool SummaryTriggerDaily() => ActionsHelper.ReturnIsElementSelected(_bySummaryDailyRadioButton);
    public string SummaryFiltersStates() => ActionsHelper.ReturnText(_bySummaryFiltersStates);
    public string SummaryFiltersCounties() => ActionsHelper.ReturnText(_bySummaryFiltersCounties);
    public string SummaryFiltersCatalogs() => ActionsHelper.ReturnAttributeValue(_bySummaryFiltersCatalogsID, "value");
    public string SummaryAlertName() => ActionsHelper.ReturnAttributeValue(_bySummaryAlertNameID, "value");
    public string SummaryNotificationEndDate() => ActionsHelper.ReturnAttributeValue(_bySummaryEndDateID, "value");
    public string SummaryEmails() => ActionsHelper.ReturnText(_bySummaryEmail);

    public void AlertsPageClickableWait()
    {
      var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
      wait.Until(ExpectedConditions.ElementToBeClickable(_byAlertsRightPanelTitle));          // text:  Alerts Setup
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
    public void EnterAlertName(string name)
    {
      ActionsHelper.Click(_byAlertNameTextPg3);
      ActionsHelper.SendKeys(_byAlertNameTextPg3, name);
    }
    public void EnterNotificationEndDate(string endDate)
    {
      ActionsHelper.Click(_byNotificationEnddatePg3);
      ActionsHelper.SendKeys(_byNotificationEnddatePg3, endDate);
    }

    public void AddEmailAddress(string addEmail)
    {
      ActionsHelper.Click(_byEmailNotificationAddEmail);
      ActionsHelper.SendKeys(_byEmailNotificationAddEmail, addEmail);
      ActionsHelper.PressEnterKey();
    }
    #endregion
  }
}
