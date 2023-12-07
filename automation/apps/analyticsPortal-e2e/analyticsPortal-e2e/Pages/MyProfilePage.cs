using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace analyticsPortal_e2e.Pages
{
  internal class MyProfilePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public MyProfilePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    #region By Locators

    private By _byMyProfileModal = By.CssSelector("div.modal-content");
    private By _byProfileModalTopHeader = By.Id("profileModal");
    private By _byProfileModalTitle = By.CssSelector("#profileTitle > span");   
    private By _byChooseCompanyName = By.CssSelector("#chooseCompanyModal div:nth-child(1) > div");
    private By _byChooseCompanyReportType = By.Id("reportTypeModal");
    private By _byChooseCompanyReportTypeOption = By.CssSelector("#reportTypeModal option");
    private By _byChooseCompanyReportTypeOption1 = By.CssSelector("#reportTypeModal > option:nth-child(1)");
    private By _byChooseCompanyReportTypeOption2 = By.CssSelector("#reportTypeModal option:nth-child(2)");
    private By _byChooseCompanyReportTypeOption3 = By.CssSelector("#reportTypeModal > option:nth-child(3)");
    private By _byChooseCompanyCancelButton = By.Id("chooseCompanyCancel");
    private By _byChooseCompanySaveButton = By.Id("chooseCompanySaveButton");
    private By _byMyProfileFirstLastName = By.CssSelector("app-profile h4");
    private By _byMyProfileEmailAddress = By.Id("profileEmail");  
    private By _byMyProfileRole = By.Id("profileRole");
    private By _byMyProfileCompanyName = By.Id("profileCompanyName");
    private By _byChooseCustomerButton = By.Id("chooseCustomerButton");     // button on the MyProfile modal
    private By _byMyProfileCancelButton = By.Id("profileCloseButton"); 
    private By _byMyProfileSaveButton = By.Id("profileSaveButton");
    private By _byMyProfileJobTitle = By.Id("jobTitleModal");
    private By _byMyProfilePhoneNumber = By.Id("phoneNumberModal");
    private By _byMyProfileSpinner = By.CssSelector("div.spinner > div.spinner-border");
    private By _byMyProfileInternalCompany = By.Id("clearButton");
    private By _byAffiliateElement = By.Id("childCustomerId");                    // non-Internal users: Choose Company modal > affiliate dropdown
    private By _byAffiliateElementFirstEntry = By.CssSelector("#childCustomerId > option:nth-child(1)");
    private By _byAffiliateElementSecondEntry = By.CssSelector("#childCustomerId > option:nth-child(2)");
    private By _byChooseCompanyInternalCompanyField = By.CssSelector("#placeholder");
    private By _byChooseCustomerInternalCompanyElement = By.Id("parentCustomerModal");
    private By _byChooseCustomerInternal2ndSpinner = By.CssSelector("#childCustomerId + div > div.spinner-border > span");
    private By _byChooseCustomerMfgCompanyDropdown4 = By.CssSelector("div > typeahead-container button:nth-child(4)");
    private By _byChooseCustomerMfgCompanyDropdown2 = By.CssSelector("div > typeahead-container button:nth-child(2)");
    private By _byChooseCustomerMfgCompanyDropdown= By.CssSelector("div > typeahead-container button");
    private By _byChooseCustomerInternalXButton = By.Id("clearButton");

    #endregion By Locators

    #region Methods

    public void ClickChooseCustomer() => ActionsHelper.Click(_byChooseCustomerButton);
    public string CaptureModalTitle() => ActionsHelper.ReturnText(_byProfileModalTitle);
    public bool IsMyProfileModalOpen() => ActionsHelper.IsElementVisible(_byProfileModalTitle, 4000);
    public string GetChooseCompanyName() => ActionsHelper.ReturnText(_byChooseCompanyName);
    public string GetChooseCompanyAffiliate() => ActionsHelper.ReturnText(_byAffiliateElement);
    public void ClickChooseCompanySaveButton() => ActionsHelper.Click(_byChooseCompanySaveButton);
    public void ClickChooseCompanyCancel() => ActionsHelper.Click(_byChooseCompanyCancelButton);
    public string GetChooseCompanyReportType() => ActionsHelper.ReturnText(_byChooseCompanyReportType);
    public void ClickChooseCompanyReportType() => ActionsHelper.Click(_byChooseCompanyReportType);
    public void ClickbyIndexChooseCompanyReportType(int index) => ActionsHelper.Click(_byChooseCompanyReportTypeOption, index);
    public void SelectInternalReportType() => ActionsHelper.Click(_byChooseCompanyReportTypeOption1);
    public string GetTextChooseCompanyParent() => ActionsHelper.ReturnAttributeValue(_byChooseCustomerInternalCompanyElement, "value");
    public void ClickChooseCompanyParentCompanyField() => ActionsHelper.DoubleClick(_byChooseCustomerInternalCompanyElement);
    public void ParentCompanyDropdownSelectNo4() => ActionsHelper.Click(_byChooseCustomerMfgCompanyDropdown4);
    public void ClickbyIndexCompanyDropdown(int index) => ActionsHelper.Click(_byChooseCustomerMfgCompanyDropdown, index);
    public void ParentCompanyDropdownSendText(string parentName)
    {
      ActionsHelper.Click(_byChooseCustomerInternalCompanyElement);
      ActionsHelper.SendKeys(_byChooseCustomerInternalCompanyElement, parentName);
      ActionsHelper.SendKeys(_byChooseCustomerInternalCompanyElement, Keys.Enter);
    }
    public void ClickChooseCompanyInternalXButton() => ActionsHelper.Click(_byChooseCustomerInternalXButton);
    public void ClickMyProfileCancelButton() => ActionsHelper.Click(_byMyProfileCancelButton);
    public void ClickMyProfileSaveButton() => ActionsHelper.Click(_byMyProfileSaveButton);
    public void WaitMyProfileModalToClose() => WaitHelper.WaitUntilElementIsInvisible(_byChooseCustomerInternal2ndSpinner);
    public string GetMyProfileUserName() => ActionsHelper.ReturnText(_byMyProfileFirstLastName);
    public string GetMyProfileEmailAddress() => ActionsHelper.ReturnText(_byMyProfileEmailAddress);
    public string GetMyProfileUserRole() => ActionsHelper.ReturnText(_byMyProfileRole);
    public string GetMyProfileCompanyName() => ActionsHelper.ReturnText(_byMyProfileCompanyName);
    public void ClearMyProfileJobTitle() => ActionsHelper.Clear(_byMyProfileJobTitle);
    public string GetMyProfileJobTitle() => ActionsHelper.ReturnAttributeValue(_byMyProfileJobTitle, "value");
    public void SetMyProfileJobTitle(string text)
    {
      ActionsHelper.Clear(_byMyProfileJobTitle);
      ActionsHelper.SendKeys(_byMyProfileJobTitle, text);
    }
    public void ClearMyProfilePhoneNumber() => ActionsHelper.Clear(_byMyProfilePhoneNumber);
    public string GetMyProfilePhoneNumber() => ActionsHelper.ReturnAttributeValue(_byMyProfilePhoneNumber, "value");
    public void SetMyProfilePhoneNumber(string text) 
    {
      ActionsHelper.Clear(_byMyProfilePhoneNumber);
      ActionsHelper.SendKeys(_byMyProfilePhoneNumber, text);
    }
    public void PhoneNumberTab() => ActionsHelper.SendKeys(_byMyProfilePhoneNumber, Keys.Tab);
    public void ClickAffiliateElement() => ActionsHelper.Click(_byAffiliateElement);            // non-Internal users: Choose Company modal > affiliate dropdown
    public void SelectFirstAffiliateElement() => ActionsHelper.Click(_byAffiliateElementFirstEntry);
    public void SelectSecondAffiliateElement() => ActionsHelper.Click(_byAffiliateElementSecondEntry);
    public void WaitAffiliateElementIsVisible()
    {
      _waitHelper.WaitUntilElementIsVisible(_byAffiliateElement);
      _waitHelper.PowerNap("medium");
    }
    public void WaitChooseCompany2ndSpinnerInVisible() => WaitHelper.WaitUntilElementIsInvisible(_byChooseCustomerInternal2ndSpinner);
    public bool WaitForTrimbleInternalAffiliate() => ActionsHelper.IsElementTextPresent(_byAffiliateElement, "TRIMBLE INTERNAL (0)");

    #endregion
  }
}
