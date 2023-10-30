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
    public string affiliates; 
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
    private readonly ReportFiltersAndDataPage _mfgReportsPage;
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
      _mfgReportsPage = new ReportFiltersAndDataPage(webDriverManager);
    }


    [When(@"User opens the (.*) modal")]
    public void WhenUserOpensTheMyProfileModal(string modalName)
    {
      _scenarioContext.Add("ModalName", modalName);       
      _uiCommon.WaitForChooseCustomerElement();      //  waits for button to render, after GET AllChildren request finishes

      if (modalName == "Choose Customer")
      {
        _uiCommon.ClickChooseCustomer();
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
        _profileData.userRole = testRole;             // the User login executing this test
      }
      else 
      {
        _uiCommon.ClickMyProfile();
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
      }
    }

    [When(@"User visits Reports page and opens the (.*) modal")]
    public void WhenUserVisitsReportsPageThenOpensMyProfileModal(string modalName)
    {
      int iFrameIndex = _navHelper.ReportsPageRefresh("ContentHealth");                // Navigates to Reports page
      _mfgReportsPage.SwitchToIframe(iFrameIndex);
      _reportData1 = _reportsHelper.CaptureDataFromReport();                                // capture initial values from Report
      _mfgReportsPage.SwitchToParentFrame();

      if (modalName == "Choose Customer") _uiCommon.ClickChooseCustomer();
      else _uiCommon.ClickMyProfile();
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
    public void WhenUserSelectsAnAffiliateCompany()
    {
      _myProfilePage.WaitAffiliateElementIsVisible2();
      _profileData = _myProfileHelper.CaptureMyProfileData("Choose Customer", testRole);         // capture current profile data from ChooseCustomer modal
      string nameCheck = _myProfileHelper.SelectSecondAffiliate("Choose Customer");
      IDictionary<string, bool> profileValidations = _myProfileHelper.ValidateMyProfile(_profileData, "Choose Customer", testRole);  // expected settings for parent-company
      string test1 = _myProfileHelper.GetCustomerNameTopHeader();
      bool test = test1.Contains(nameCheck);
      profileValidations.Add("TopHeaderNameMatchChooseCompany", test);                           // checks Customer-name in top header matches Choose Company setting

      foreach (var (key, value) in profileValidations)
      {
        _output.WriteLine($" ~~~~~ {key}:  {value}");
        Assert.True(value);
      }
    }

    [When(@"User clicks Choose Customer button and selects an Affiliate company")]
    public void WhenUserClicksChooseCustomerButtonAndSelectsAnAffiliateCompany()
    {    
      _myProfilePage.ClickChooseCustomer();
      _myProfilePage.WaitAffiliateElementIsVisible2();
      _profileData = _myProfileHelper.CaptureMyProfileData("Choose Customer", testRole);      // only Choose Customer data needs to be checked for this test
      string nameCheck = _myProfileHelper.SelectSecondAffiliate("My Profile");
      IDictionary<string, bool> profileValidations = _myProfileHelper.ValidateMyProfile(_profileData, "Choose Customer", testRole);  // expected settings for parent-company
      string test1 = _myProfileHelper.GetCustomerNameTopHeader();
      bool test = test1.Contains(nameCheck);
      profileValidations.Add("TopHeaderNameMatchChooseCompany", test);            // checks that  on Customer name displayed in top header matches Choose Company setting

      foreach (var (key, value) in profileValidations)
      {
        _output.WriteLine($" ~~~~~ {key}:  {value}");
        Assert.True(value);                                       
      }
    }

    [Then(@"Reports page displays reports for the selected company")]
    public void ThenReportsPageDisplaysReportsForTheSelectedCompany()
    {
      _mfgReportsPage.SwitchToIframe(0);
      _reportData2 = _reportsHelper.CaptureDataFromReport();                // capture values from Report again and validate the data in Report has changed
      _mfgReportsPage.SwitchToParentFrame();
      bool result = _reportsHelper.compareResults(_reportData1, _reportData2);  
      _output.WriteLine(" ~~~~~ Customer name from top header ---" + _myProfileHelper.GetCustomerNameTopHeader() + "---");
      Assert.True(result);

      if (result)                     // opens Choose-Customer modal to switch back to parent company, at end of the test
      {
        _uiCommon.ClickChooseCustomer();
        _myProfilePage.ClickAffiliateElement();
        _myProfilePage.SelectFirstAffiliateElement();
        _waitHelper.PowerNap("small");
        _myProfilePage.ClickChooseCompanySaveButton();
        _reportsPage.WaitForLoadingDataModalToBeVisible();
        _reportsPage.WaitForLoadingDataModalToClose();
        _reportsPage.WaitForReportsPageTitleToDisplay();
        _output.WriteLine(" ~~~~~ Resetting back to parent customer");
        Assert.True(_profileData.companyName == _myProfileHelper.GetCustomerNameTopHeader());
      }
    }

    [When(@"Update the user-editable fields and Save")]
    public void WhenUpdateTheUser_EditableFieldsAndSave()
    {
      string modalName = _scenarioContext.Get<string>("ModalName");
      //  ADD steps to edit the JobTitle, PhoneNumber fields on MyProfile modal
      //  ADD steps to SAVE changes to MyProfile modal
    }

    [Then(@"Updated information is displayed in MyProfile")]
    public void ThenUpdatedInformationIsDisplayedInMyProfile()
    {
      // ADD steps to validate the changes to MyProfile / ChooseCustomer modal
      _output.WriteLine(" ~~~~~ profile data.companyName= {0}, email= {1} ", _profileData.companyName, _profileData.email);
    }

    [When(@"User makes changes and clicks Cancel/Close buttons")]
    public void WhenUserMakesChangesAndClicksCancelCloseButtons()
    {
      string modalName = _scenarioContext.Get<string>("ModalName");
      //  ADD steps to edit the JobTitle, PhoneNumber fields on MyProfile modal  (no save), then click Cancel button
    }

    [Then(@"Verify no change to user-editable fields in MyProfile")]
    public void ThenVerifyNoChangeToUserEditableFieldsInMyProfile()
    {
      // ADD steps to reopen MyProfile modal, capture data again, validate no-change to MyProfile data from previous steps
      _output.WriteLine(" ~~~~~ profile data.companyName= {0}, email= {1} ", _profileData.companyName, _profileData.email);
    }
  }
}
