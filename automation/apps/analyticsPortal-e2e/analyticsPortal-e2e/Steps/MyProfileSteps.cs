using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using analyticsPortal_e2e.Pages.Reports;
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
    public string allAffiliates;
    public string selectedAffiliate;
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
      if (!IsMyProfileOpen) _scenarioContext.Add("ModalName", modalName);

      if(modalName == "Choose Customer" && IsMyProfileOpen == true)     // opens Choose Customer modal from button in MyProfile modal
      {
        _myProfilePage.ClickChooseCustomer();
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
        _profileData.userRole = testRole;             
      }
      else if(modalName == "Choose Customer" && IsMyProfileOpen != true)
      {
        _uiCommon.WaitForChooseCustomerElement();                      //  waits for button to render
        _uiCommon.OpenChooseCustomerModalTopHeader();
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
        _profileData.userRole = testRole;
      }
      else
      {
        _uiCommon.OpenMyProfileModalTopHeader();
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
      }
    }
    
    [When(@"User visits Reports page and opens the (.*) modal")]
    public void WhenUserVisitsReportsPageThenOpensModal(string modalName)
    {
      int iFrameIndex = 0;
      if (testRole == "InternalUser") iFrameIndex = _navHelper.ReportsPageRefresh("TrimbleConstructionContent");
      else iFrameIndex = _navHelper.ReportsPageRefresh("ContentHealth");
      string customerName = _myProfileHelper.GetCustomerNameTopHeader();
      _reportDataPage.SwitchToIframe(iFrameIndex);
      _reportData1 = _reportsHelper.CaptureDataFromReport();                                // capture initial values from Report
      _reportDataPage.SwitchToParentFrame();
      _scenarioContext.Add("CustomerNameOriginal", customerName);
      _scenarioContext.Add("ModalName", modalName);

      if (modalName == "Choose Customer" && testRole == "InternalUser")
      {
        _uiCommon.OpenChooseCustomerModalTopHeader();
        _myProfilePage.WaitChooseCompany2ndSpinnerInVisible();
      }
      else if (modalName == "Choose Customer" && testRole != "InternalUser")
      {
        _uiCommon.OpenChooseCustomerModalTopHeader();
      }
      else _uiCommon.OpenMyProfileModalTopHeader();
    }

    [Then(@"Profile information for this User is displayed")]
    public void ThenProfileInformationForThisUserIsDisplayed()
    {
      string modalName = _scenarioContext.Get<string>("ModalName");;
      IDictionary<string, bool> results = _myProfileHelper.ValidateMyProfile(_profileData, modalName, testRole);

      if (modalName == "Choose Customer") _myProfilePage.ClickChooseCompanyCancel();
      else
      {
        _myProfilePage.ClickMyProfileCancelButton();
        _myProfilePage.WaitMyProfileModalToClose();
      }

      foreach (var (key, value) in results)
      {
        _output.WriteLine($" ~~~~~ {key},  {value}");
        Assert.True(value);
      }
    }

    [When(@"User selects an Affiliate company")]
    public void WhenUserSelectsAnAffiliateCompany()                                     // MFG users starting at Choose Customer modal and switching affiliates
    {
      _profileData = _myProfileHelper.CaptureModalDataAndSelectAffiliate("Choose Customer", testRole);
      RunValidationsChooseCustomerModal(_profileData.selectedAffiliate);
    }

    [When(@"User clicks Choose Customer button and selects an Affiliate company")]
    public void WhenUserClicksChooseCustomerButtonAndSelectsAnAffiliateCompany()      // MFG users starting at MyProfile modal and switching affiliates
    {    
      _myProfilePage.ClickChooseCustomer();
      _profileData = _myProfileHelper.CaptureModalDataAndSelectAffiliate("My Profile", testRole);
      RunValidationsChooseCustomerModal(_profileData.selectedAffiliate);
    }

    [Then(@"Reports page displays reports for the affiliate company")]
    public void ThenReportsPageDisplaysReportsForTheAffiliateCompany()      // Manufacturer, ManufacturerBasic users
    {
      bool result = RunCaptureReportsData();
      Assert.False(result);           // expected result is FALSE, indicating the Reports data is different from 1st to 2nd run

      if (!result) _myProfileHelper.SwitchBackToParent(_profileData);   // opens Choose-Customer modal to switch back to parent company
    }

    [When(@"User changes Report Type and selects (.*) Company, Affiliate")]
    public void WhenUserChangesReportTypeAndSelectsCompanyAffiliate(string targetUserRole)
    {
      string newCustomerNameTopHeader = "";
      _profileData = _myProfileHelper.CaptureMyProfileData("Choose Customer", testRole);         // capture profile data from ChooseCustomer modal
      _profileData.userRole = testRole;
      _scenarioContext.Add("TargetUserRole", targetUserRole);
      string modalName = _scenarioContext.Get<string>("ModalName");

      if (targetUserRole == "Contractor" && modalName == "Choose Customer")
      {
        newCustomerNameTopHeader = _myProfileHelper.SelectUserRoleAffiliateAndSave("Contractor", "TRIMBLE CONTRACTOR");
        _waitHelper.PowerNap("medium");
      }
      else if (targetUserRole == "Contractor" && modalName == "My Profile")
      {
        newCustomerNameTopHeader = _myProfileHelper.SelectContractorAndClose2Modals();
        _waitHelper.PowerNap("medium");
      }
      else
      {
        _profileData.selectedAffiliate = _myProfileHelper.SelectUserRoleAffiliateAndSave("Manufacturer", "4th entry");
        _waitHelper.PowerNap("medium");
        RunValidationsChooseCustomerModal(newCustomerNameTopHeader);
      }
      _output.WriteLine(" ^^^^^ Topheader companyname= " + newCustomerNameTopHeader);
    }

    [When(@"User changes Report Type and selects Manufacturer Company and Affiliate by text-entry")]
    public void WhenUserChangesReportTypeAndSelectsManufacturerCompanyAndAffiliateByText_Entry()
    {
      _scenarioContext.Add("TargetUserRole", "Manufacturer");
      _profileData = _myProfileHelper.CaptureMyProfileData("Choose Customer", testRole);         // capture profile data from ChooseCustomer modal
      string newCustomerNameTopHeader = _myProfileHelper.SelectUserRoleAffiliateByTextEntry("NIBCO");
      _profileData.userRole = testRole;
      _waitHelper.PowerNap("small");
    }

    [When(@"User selects Manufacturer Report Type and selects Company and Affiliate")]
    public void WhenUserSelectsManufacturerReportTypeAndSelectsCompanyAndAffiliate()          // Prerequisite:  Choose Company modal is open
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
      else result = RunCaptureReportsData();
      Assert.False(result);                           // expected result is FALSE, indicating the Reports data is different from 1st to 2nd run

      if (!result) _myProfileHelper.SwitchBackToParent(_profileData);      // open Choose Customer to switch back to Internal user
    }

    [When(@"User tests clear text and Cancel buttons")]
    public void WhenUserTestsClearTextAndCancelButtons()        // Prerequisite: Choose Company modal is open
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
    }

    [Then(@"Verify no change to Report settings on Choose a Company tab")]
    public void ThenVerifyNoChangeToReportSettingsOnChooseACompanyTab()
    {
      bool result = RunCaptureReportsData();           // expected result is TRUE, indicates Reports data is same between the 2 objects
      Assert.True(result);
      string customerName = _myProfileHelper.GetCustomerNameTopHeader();
      Assert.Equal(_scenarioContext.Get<string>("CustomerNameOriginal"), customerName);
      _output.WriteLine(" ~~~ Company name in top header= " + customerName);
    }

    [When(@"Update the user editable fields and Save")]
    public void WhenUpdateTheUser_EditableFieldsAndSave()
    {
      var jobtitle = "Manager";
      var phonenumber = "1-800-Trimble";
      _scenarioContext.Add("ProfileTextJobtitle", jobtitle);
      _scenarioContext.Add("ProfileTextPhonenumber", phonenumber);
      _myProfilePage.SetMyProfileJobTitle(jobtitle);
      _myProfilePage.SetMyProfilePhoneNumber(phonenumber);
      _myProfilePage.ClickMyProfileSaveButton();
      _uiCommon.WaitForDataLoadingModalToBeVisible("Updating Profile");
      _uiCommon.WaitForDataLoadingModalToClose();
    }

    [Then(@"Updated information is displayed in MyProfile")]
    public void ThenUpdatedInformationIsDisplayedInMyProfile()
    {
      _uiCommon.OpenMyProfileModalTopHeader();
      var jobTitle = _scenarioContext.Get<string>("ProfileTextJobtitle");
      var phoneNumber = _scenarioContext.Get<string>("ProfileTextPhonenumber");
      Assert.Equal(jobTitle, _myProfilePage.GetMyProfileJobTitle());
      Assert.Equal(phoneNumber, _myProfilePage.GetMyProfilePhoneNumber());
      _output.WriteLine("~~~ Updated profile: jobtitle= {0}, phone number= {1}", _myProfilePage.GetMyProfileJobTitle(), _myProfilePage.GetMyProfilePhoneNumber());
      _myProfilePage.SetMyProfileJobTitle("none");              // update Myprofile for next test-run, else same text changes wont save
      _myProfilePage.ClearMyProfilePhoneNumber();
      _myProfilePage.ClickMyProfileSaveButton();
      _uiCommon.WaitForDataLoadingModalToBeVisible("Updating Profile");
      _uiCommon.WaitForDataLoadingModalToClose();
    }

    [When(@"User makes changes and clicks Cancel and Close buttons")]
    public void WhenUserMakesChangesAndClicksCancelCloseButtons()
    {
      _output.WriteLine(" ~~~ Current profile: jobtitle= {0}, phone number= {1}", _myProfilePage.GetMyProfileJobTitle(), _myProfilePage.GetMyProfilePhoneNumber());
      _myProfilePage.SetMyProfileJobTitle("Business Analyst");
      _myProfilePage.SetMyProfilePhoneNumber("1-555-Trimble");
      _myProfilePage.ClickMyProfileCancelButton();
    }

    [Then(@"Verify no change to user-editable fields in MyProfile")]
    public void ThenVerifyNoChangeToUserEditableFieldsInMyProfile()
    {
      _uiCommon.OpenMyProfileModalTopHeader();
      Assert.Equal(_profileData.jobTitle, _myProfilePage.GetMyProfileJobTitle());
      Assert.Equal(_profileData.phoneNumber, _myProfilePage.GetMyProfilePhoneNumber());
      _myProfilePage.ClickMyProfileCancelButton();
    }

    private void RunValidationsChooseCustomerModal(string affiliateName)
    {
      IDictionary<string, bool> profileValidations = _myProfileHelper.ValidateMyProfile(_profileData, "Choose Customer", testRole);  // expected settings for parent-company
      string customerNameFromHeader =  _myProfileHelper.GetCustomerNameTopHeader();
      bool test = customerNameFromHeader.Contains(_profileData.selectedAffiliate);
      profileValidations.Add("TopHeaderNameMatchChooseCompany", test);                 // checks Customer-name in top header matches Choose Company setting

      foreach (var (key, value) in profileValidations)
      {
        _output.WriteLine($" ~~~~~ {key}:  {value}");
        Assert.True(value);
      }
    }

    private bool RunCaptureReportsData()
    {
      _reportDataPage.SwitchToIframe(0);
      _reportData2 = _reportsHelper.CaptureDataFromReport();                // capture values again and validate if the Report data has changed
      bool result = _reportsHelper.compareResults(_reportData1, _reportData2);   // when TRUE, the report data is same between the 2 objects
      _reportDataPage.SwitchToParentFrame();
      return result;
    }
  }
}
