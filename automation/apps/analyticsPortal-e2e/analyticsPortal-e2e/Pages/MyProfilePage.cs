using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;

namespace analyticsPortal_e2e.Pages
{
  internal class MyProfilePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public MyProfilePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    #region By Locators

    private By _byChooseCustomerButton = By.Id("headerParentCustomerName");
    private By _byMyProfileModal = By.Id("profileModal");
    //private By _byMyProfileTitle = By.Id("parentCustomerId");  
    private By _byMyProfileCompanyTitle = By.CssSelector("#chooseCompanyModal div:nth-child(1) > div");
    private By _byMyProfileCancelButton = By.Id("chooseCompanyCancel");

    //private By _byAlertCreatedToastMsg = By.CssSelector("div.hot-toast-message > div > dynamic-view > div");
    //private By _byAlertDeleteButton = By.Id("alertButtonDelete");
    //private By _byAlertDetailProductsDropdown = By.CssSelector("#alertDetailsCatalogs #dropdown-basic > li > a");
    //private By _byAlertDetailsAdfilters = By.Id("alertDetailsAdFilters");
    //private By _byAlertDetailsCatalogs = By.Id("alertDetailsCatalogs");
    //private By _byAlertDetailsCatalogsButton = By.CssSelector("#button-basic\\ alertDetailsButtonCatalogs");
    //private By _byAlertDetailsCatalogsText = By.CssSelector("#alertDetailsCatalogs > div");
    //private By _byAlertDetailsDateRange = By.Id("alertDetailsDateRange");
    //private By _byAlertDetailsEmail = By.Id("alertDetailsEmails");
    //private By _byAlertDetailsEmailButton = By.CssSelector("#button-basic\\ alertDetailsButtonEmails");
    //private By _byDataLoadingModal = By.Id("dataLoadingModal");
    //private By _ByDeleteModalDeleteButton = By.CssSelector("app-confirm-delete button.btn-primary");
    //private By _byGettingAlertsModal = By.CssSelector("div.progress-container > img[alt='Loading Animation']");
    //private By _byLeftPanelAlertsList = By.Id("list-group");
    //private By _byRightPanelAlertStandardDescription = By.Id("alertTextSetup");
    //private By _byRightPanelSelectedAlertName = By.Id("alertName");
    //private By _byRightPanelTitle = By.Id("alertsHeader");
    //private By _bySubmittingAlertModal = By.CssSelector("app-spinner > div.modal-progress");
    //private By _byTextElementGettingAlertsModal = By.CssSelector("p.card-caption");

    #endregion By Locators

    #region Methods

    public void ClickChooseCustomer() => ActionsHelper.Click(_byChooseCustomerButton);
    public string CaptureMyProfileCompanyName() => ActionsHelper.ReturnText(_byMyProfileCompanyTitle);
    public void ClickMyProfileCancel() => ActionsHelper.Click(_byMyProfileCancelButton);

    #endregion
    //public void WaitForSubmittingAlertModalToBeVisible() => ActionsHelper.IsElementTextPresent(_bySubmittingAlertModal, "Submitting Alert...");

    //public void WaitForSubmittingAlertModalToClose() => ActionsHelper.IsElementInvisible(_bySubmittingAlertModal);

    //public void WaitForToastMsgToBeVisible(string text) => ActionsHelper.IsElementTextPresent(_byAlertCreatedToastMsg, text);

    //public void WaitForToastMsgToClose() => ActionsHelper.IsElementInvisible(_byAlertCreatedToastMsg);

    //#endregion Methods for Modals

    //#region Methods for Alerts page

    //public string CaptureAlertAdFilters() => ActionsHelper.ReturnText(_byAlertDetailsAdfilters);

    //public string CaptureAlertCatalogs() => ActionsHelper.ReturnText(_byAlertDetailsCatalogs);

    //public string CaptureAlertDateRange() => ActionsHelper.ReturnText(_byAlertDetailsDateRange);

    //public string CaptureAlertEmails() => ActionsHelper.ReturnText(_byAlertDetailsEmail);

    //public string CaptureAlertEnddate() => ActionsHelper.ReturnText(_byAlertDetailsEnddate);

    //public string CaptureAlertMonitor() => ActionsHelper.ReturnText(_byAlertDetailsMonitor);

    //public string CaptureAlertName() => ActionsHelper.ReturnText(_byRightPanelSelectedAlertName);

    //public string CaptureAlertRegions() => ActionsHelper.ReturnText(_byAlertDetailsRegions);

    //public string CaptureAlertsList() => ActionsHelper.ReturnText(_byLeftPanelAlertsList);

    //public string CaptureAlertTrigger() => ActionsHelper.ReturnText(_byAlertDetailsTrigger);

    //public void ClickAddNewButton() => ActionsHelper.Click(_byAddNewButton);

    //public void ClickAlertCloseButton() => ActionsHelper.Click(_byAlertCloseButton);

    //public void ClickAlertDeleteButton() => ActionsHelper.Click(_byAlertDeleteButton);

    //public void ClickAlertEditButton() => ActionsHelper.Click(_byAlertEditButton);

    //public void ClickAlertEmailsButton() => ActionsHelper.Click(_byAlertDetailsEmailButton);

    //public void ClickAlertProductsDropdownBtn() => ActionsHelper.Click(_byAlertDetailsCatalogsButton);

    //public void ClickAlertSetupDescription() => ActionsHelper.Click(_byAlertSetupDescription);

    //public void ClickDeleteButtonDeleteModal() => ActionsHelper.Click(_ByDeleteModalDeleteButton);

    //public string ReturnProductsText() => ActionsHelper.ReturnText(_byAlertDetailProductsDropdown);

    //#endregion Methods for Alerts page

    //#region Wait and Other Methods

    //public void AddEmailAddress(string addEmail)
    //{
    //  ActionsHelper.Click(_byEmailNotificationAddEmail);
    //  ActionsHelper.SendKeys(_byEmailNotificationAddEmail, addEmail + Keys.Enter);
    //}

    //public void AlertsPageClickableWait()
    //{
    //  var wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(60));
    //  wait.Until(ExpectedConditions.ElementToBeClickable(_byRightPanelTitle));          // text:  Alerts Setup
    //}

    //public void EnterAlertName(string name)
    //{
    //  ActionsHelper.Click(_byAlertNameTextPg3);
    //  ActionsHelper.Clear(_byAlertNameTextPg3);
    //  ActionsHelper.SendKeys(_byAlertNameTextPg3, name);
    //}

    //public void EnterTriggerCount(int count)
    //{
    //  ActionsHelper.Click(_byTriggerCount);
    //  ActionsHelper.SendKeys(_byTriggerCount, count.ToString());
    //}

    //public bool IsAlertsPageDisplayed(string user)
    //{
    //  bool isDisplayed = false;

    //  try
    //  {
    //    if (user == "AlertsMFG")
    //    {
    //      AlertsPageClickableWait();
    //      isDisplayed = ActionsHelper.IsElementTextPresent(_byAlertsPageTitleTextMFG, "Alerts");
    //    }
    //    else if (user == "AlertsMFGbasic")
    //    {
    //      isDisplayed = ActionsHelper.IsElementTextPresent(_byAlertsPageTitleTextMFGbasic, "Alerts");
    //    }
    //  }
    //  catch
    //  {
    //    isDisplayed = false;
    //  }
    //  return isDisplayed;
    //}

    //#endregion Wait and Other Methods
  }
}
