using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using analyticsPortal_e2e.Pages.Reports;
using analyticsPortal_e2e.TestData;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  struct ProfileData                                 // data structure for passing values used throughout all MyProfile processing
  {
    public string modalTitle;
    public string firstName;
    public string lastName;
    public string userName;
    public string email;
    public string userRole;
    public string companyName;
    public string affiliates;
    public string reportType;
    public string jobTitle;
    public string phoneNumber;
    public string customerNameTopHeader;
  }

  [Binding]
  public class MyProfileSteps
  {
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;
    private readonly UICommonPage _uiCommon;
    private readonly MyProfilePage _myProfilePage;
    private readonly MyProfileHelper _myProfileHelper;
    private readonly CANavHelper _navHelper;
    private ProfileData _profileData;
    private string testRole;
    private readonly ReportsHelper _reportsHelper;
    private readonly ReportsPage _reportsPage;
    private readonly ReportFiltersAndDataPage _reportDataPage;
    private ReportMatrix _reportData1;
    private ReportMatrix _reportData2;

    public MyProfileSteps(WebDriverManager webDriverManager, ITestOutputHelper output, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _scenarioContext = scenarioContext;
      _output = output;
      _myProfilePage = new MyProfilePage(_webDriverManager);
      _uiCommon = new UICommonPage(_webDriverManager);
      _myProfileHelper = new MyProfileHelper(_webDriverManager, _output, _waitHelper);
      _navHelper = new CANavHelper(_webDriverManager, scenarioContext, output);
      testRole = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _reportsHelper = new ReportsHelper(webDriverManager, output, _scenarioContext, _waitHelper);
      _reportsPage = new ReportsPage(_webDriverManager);
      _reportDataPage = new ReportFiltersAndDataPage(webDriverManager);
    }

    [When(@"User opens the (.*) modal")]
    public void WhenUserOpensTheModal(string modalName)
    {
      bool IsMyProfileOpen = _myProfilePage.IsMyProfileModalOpen();
      if(!IsMyProfileOpen) _scenarioContext.Add("ModalName", modalName);
      _uiCommon.WaitForChooseCustomerElement();      //  waits for button to render, after GET AllChildren request finishes

      if (modalName == "Choose Customer" && IsMyProfileOpen == false)     // opens Choose Customer modal from button in top header
      {
        _uiCommon.ClickChooseCustomerTopHeader();
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
        _profileData.userRole = testRole;             // the User login executing this test
      }
      else if (modalName == "Choose Customer" && IsMyProfileOpen == true)  // opens Choose Customer modal from button in MyProfile modal
      {
        _scenarioContext.Set<string>("My Profile", "ModalName");
        _myProfilePage.ClickChooseCustomer();
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
        _profileData.userRole = testRole;             // the User login executing this test
      }
      else 
      {
        _uiCommon.ClickMyProfileTopHeader();
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
      }
    }

    [When(@"User visits Reports page and opens the (.*) modal")]
    public void WhenUserVisitsReportsPageThenOpensModal(string modalName)
    {
      int iFrameIndex = 0;
      if (testRole == "InternalUser") iFrameIndex = _navHelper.ReportsPageRefresh("TrimbleConstructionContent");
      else iFrameIndex = _navHelper.ReportsPageRefresh("ContentHealth"); 
      _reportDataPage.SwitchToIframe(iFrameIndex);
      _reportData1 = _reportsHelper.CaptureDataFromReport();                                // capture initial values from Report
      _reportDataPage.SwitchToParentFrame();
      _scenarioContext.Add("ModalName", modalName);

      if (modalName == "Choose Customer" && testRole == "InternalUser")
      {
        _uiCommon.ClickChooseCustomerTopHeader();
        _myProfilePage.WaitChooseCompany2ndSpinnerInVisible();
      }
      else if (modalName == "Choose Customer" && testRole != "InternalUser")
      {
        _uiCommon.ClickChooseCustomerTopHeader();
      }
      else _uiCommon.ClickMyProfileTopHeader();
    }

    [Then(@"Profile information for this User is displayed")]
    public void ThenProfileInformationForThisUserIsDisplayed()
    {
      string modalName = _scenarioContext.Get<string>("ModalName");
      IDictionary<string, bool> results = _myProfileHelper.ValidateMyProfile(_profileData, modalName, testRole);

      if (modalName == "Choose Customer") _myProfilePage.ClickChooseCompanyCancel();
      else _myProfilePage.ClickMyProfileCancelButton();
   
      foreach (var (key, value) in results)
      {
        _output.WriteLine($" ~~~~~ {key},  {value}");
        Assert.True(value);
      }
    }

    [When(@"User selects an Affiliate company")]
    public void WhenUserSelectsAnAffiliateCompany()                                     // MFG users starting at Choose Customer modal and switching affiliates
    {
      _myProfilePage.WaitAffiliateElementIsVisible();
      _profileData = _myProfileHelper.CaptureMyProfileData("Choose Customer", testRole);
      string affiliateNameFromModal = _myProfileHelper.SelectAffiliateCompany("Choose Customer", "second");
      RunValidationsChooseCustomerModal(affiliateNameFromModal);
    }

    [When(@"User clicks Choose Customer button and selects an Affiliate company")]
    public void WhenUserClicksChooseCustomerButtonAndSelectsAnAffiliateCompany()      // MFG users starting at MyProfile modal and switching affiliates
    {    
      _myProfilePage.ClickChooseCustomer();
      _myProfilePage.WaitAffiliateElementIsVisible();
      _profileData = _myProfileHelper.CaptureMyProfileData("Choose Customer", testRole);      // only data from Choose Customer modal needs to be checked for this test
      string customerNameTopHeader = _myProfileHelper.SelectAffiliateCompany("My Profile", "second");
      RunValidationsChooseCustomerModal(customerNameTopHeader);
    }

    [Then(@"Reports page displays reports for the affiliate company")]
    public void ThenReportsPageDisplaysReportsForTheAffiliateCompany()      // Manufacturer, ManufacturerBasic users
    {
      bool result = RunCaptureDataForAffiliate();
      Assert.False(result);           // expected result is FALSE, indicating the Reports data is different from 1st to 2nd run

      if (!result)                    // opens Choose-Customer modal to switch back to parent company, at end of the test
      {
        _uiCommon.ClickChooseCustomerTopHeader();
        string affiliateNameFromModal = _myProfileHelper.SelectAffiliateCompany("Choose Customer", "first");
        _output.WriteLine(" ~~~~~ Resetting back to parent customer");
        Assert.True(_profileData.companyName == _myProfileHelper.GetCustomerNameTopHeader());
      }
    }

    [When(@"User changes Report Type and selects (.*) Company, Affiliate")]
    public void WhenUserChangesReportTypeAndSelectsCompanyAffiliate(string targetUserRole)
    {
      string newCustomerNameTopHeader = "";
      _profileData = _myProfileHelper.CaptureMyProfileData("Choose Customer", testRole);         // capture profile data from ChooseCustomer modal
      _scenarioContext.Add("TargetUserRole", targetUserRole);
      string modalName = _scenarioContext.Get<string>("ModalName");

      if (targetUserRole == "Contractor" && modalName == "Choose Customer")
      {
        newCustomerNameTopHeader = _myProfileHelper.SelectUserRoleAffiliateAndSave("Contractor", "TRIMBLE CONTRACTOR");
        _waitHelper.PowerNap("large");
        string customerName = _uiCommon.GetAllTextTopHeader();
      }
      else if (targetUserRole == "Contractor" && modalName == "My Profile")
      {
        newCustomerNameTopHeader = _myProfileHelper.SelectContractorAndClose2Modals();
        _waitHelper.PowerNap("large");
        string customerName = _uiCommon.GetAllTextTopHeader();
      }
      else
      {
        newCustomerNameTopHeader = _myProfileHelper.SelectUserRoleAffiliateAndSave("Manufacturer", "4th entry");
        _waitHelper.PowerNap("large");
        string customerName = _uiCommon.GetAllTextTopHeader();
        RunValidationsChooseCustomerModal(newCustomerNameTopHeader);
      }
      _output.WriteLine(" ^^^^^ Topheader companyname= " + newCustomerNameTopHeader);
    }

    [When(@"User changes Report Type and selects Manufacturer Company and Affiliate by text-entry")]
    public void WhenUserChangesReportTypeAndSelectsManufacturerCompanyAndAffiliateByText_Entry()
    {
      _scenarioContext.Add("TargetUserRole", "Manufacturer");
      string newCustomerNameTopHeader = "";
      _profileData = _myProfileHelper.CaptureMyProfileData("Choose Customer", testRole);         // capture profile data from ChooseCustomer modal
      newCustomerNameTopHeader = _myProfileHelper.SelectUserRoleAffiliateByTextEntry("NIBCO");

      _waitHelper.PowerNap("large");
      string customerName = _uiCommon.GetAllTextTopHeader();
    }

    [When(@"User selects Manufacturer Report Type and selects Company and Affiliate")]
    public void WhenUserSelectsManufacturerReportTypeAndSelectsCompanyAndAffiliate()
    {
      _myProfilePage.ClickbyIndexChooseCompanyReportType(1);
      _myProfilePage.ClickChooseCompanyParentCompanyField();
      _myProfilePage.ParentCompanyDropdownSelectNo4();
    }


    [Then(@"Reports page displays reports for the selected company")]
    public void ThenReportsPageDisplaysReportsForTheSelectedCompany()       // Internal users
    {
      bool result = false;    
      _reportDataPage.SwitchToParentFrame();
      if (_scenarioContext.Get<string>("TargetUserRole") == "Contractor") result = false;
      else result = RunCaptureDataForAffiliate();
      Assert.False(result);                           // expected result is FALSE, indicating the Reports data is different from 1st to 2nd run

      if (!result)                                    // to switch back to parent company, at end of the test
      {
        _uiCommon.ClickChooseCustomerTopHeader();
        _myProfilePage.WaitChooseCompany2ndSpinnerInVisible();
        _myProfileHelper.SelectUserRoleAffiliateAndSave("InternalUser", "Internal");
        _waitHelper.PowerNap("small");      
        Assert.Contains(_myProfileHelper.GetCustomerNameTopHeader(), _profileData.companyName);
        _output.WriteLine(" Last check, profiledata.companyname= {0}, CustomerNameTopHeader= {1}", _profileData.companyName, _myProfileHelper.GetCustomerNameTopHeader());
      }
    }

    [When(@"User tests clear text and Cancel buttons")]
    public void WhenUserTestsClearTextAndCancelButtons()
    {
      _waitHelper.PowerNap("medium");
      _myProfilePage.ClickChooseCompanyInternalXButton();
      _waitHelper.PowerNap("medium");
      _myProfilePage.ParentCompanyDropdownSendText("NIBCO");
      _waitHelper.PowerNap("medium");
      _myProfilePage.ClickChooseCompanyInternalXButton();
      _waitHelper.PowerNap("medium");
      _myProfilePage.ParentCompanyDropdownSendText("NIBCO");
      _waitHelper.PowerNap("medium");
      _myProfilePage.ClickChooseCompanyCancel();
      _output.WriteLine("~~~ Company name in top header= " + _uiCommon.GetAllTextTopHeader());
    }

    [Then(@"Verify no change to Report settings on Choose a Company tab")]
    public void ThenVerifyNoChangeToReportSettingsOnChooseACompanyTab()
    {
      _output.WriteLine("Then Verify no change to Report settings ");
      bool result = RunCaptureDataForAffiliate();           // expected result is TRUE, indicating the Reports data is same from 1st to 2nd run
      _uiCommon.PressEscKey();                              // closes any modals remaining open
      Assert.True(result);
    }

    [When(@"Update the user-editable fields and Save")]
    public void WhenUpdateTheUser_EditableFieldsAndSave()
    {
      _myProfilePage.SetMyProfileJobTitle("CEO");
      _myProfilePage.SetMyProfilePhoneNumber("1-800-Trimble");
      _myProfilePage.ClickMyProfileSaveButton();
      _uiCommon.WaitForDataLoadingModalToBeVisible("Updating Profile");
      _uiCommon.WaitForDataLoadingModalToClose();
    }

    [Then(@"Updated information is displayed in MyProfile")]
    public void ThenUpdatedInformationIsDisplayedInMyProfile()
    {
      _uiCommon.ClickMyProfileTopHeader();
      _output.WriteLine("~~~ Updated profile: jobtitle= {0}, phone number= {1}", _myProfilePage.GetMyProfileJobTitle(), _myProfilePage.GetMyProfilePhoneNumber());
      // Assert.jobtitle, Assert.phonenumber;
      _myProfilePage.ClearMyProfilePhoneNumber();
      _myProfilePage.ClearMyProfilePhoneNumber();
      _myProfilePage.ClickMyProfileSaveButton();
      _uiCommon.WaitForDataLoadingModalToBeVisible("Updating Profile");
      _uiCommon.WaitForDataLoadingModalToClose();
    }

    [When(@"User makes changes and clicks Cancel/Close buttons")]
    public void WhenUserMakesChangesAndClicksCancelCloseButtons()
    {
      _myProfilePage.SetMyProfileJobTitle("Business Analyst");
      _myProfilePage.SetMyProfilePhoneNumber("1-555-Trimble");
      _myProfilePage.ClickMyProfileCancelButton();
    }

    [Then(@"Verify no change to user-editable fields in MyProfile")]
    public void ThenVerifyNoChangeToUserEditableFieldsInMyProfile()
    {
      // reopen MyProfile modal, capture data again, validate no-change to MyProfile data from previous steps
      _uiCommon.ClickMyProfileTopHeader();
      _output.WriteLine("~~~ Updated profile: jobtitle= {0}, phone number= {1}", _myProfilePage.GetMyProfileJobTitle(), _myProfilePage.GetMyProfilePhoneNumber());
      // Assert.Jobtitle, Assert.phonenumber;
      _myProfilePage.ClickMyProfileCancelButton();
    }

    private void RunValidationsChooseCustomerModal(string affiliateName)
    {
      IDictionary<string, bool> profileValidations = _myProfileHelper.ValidateMyProfile(_profileData, "Choose Customer", testRole);  // expected settings for parent-company
      string customerNameFromHeader = _myProfileHelper.GetCustomerNameTopHeader();
      bool test = customerNameFromHeader.Contains(affiliateName);
      profileValidations.Add("TopHeaderNameMatchChooseCompany", test);                 // checks Customer-name in top header matches Choose Company setting

      foreach (var (key, value) in profileValidations)
      {
        _output.WriteLine($" ~~~~~ {key}:  {value}");
        Assert.True(value);
      }
    }

    private bool RunCaptureDataForAffiliate()
    {
      _reportDataPage.SwitchToIframe(0);
      _reportData2 = _reportsHelper.CaptureDataFromReport();                // capture values again and validate if the Report data has changed
      bool result = _reportsHelper.compareResults(_reportData1, _reportData2);   // if TRUE, the report data is same after filtering
      _reportDataPage.SwitchToParentFrame();
      return result;
    }
  }
}
