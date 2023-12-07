using analyticsPortal_e2e.Pages;
using analyticsPortal_e2e.Pages.Reports;
using analyticsPortal_e2e.Steps;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class MyProfileHelper
  {
    private WebDriverManager _webDriverManager;
    private readonly MyProfilePage _myProfilePage;
    private ITestOutputHelper _output;
    private readonly DataHelper _dataHelper;
    private WaitHelper _waitHelper;
    private readonly UICommonPage _uiCommon;
    private readonly ReportsPage _reportsPage;
    private ReportFiltersAndDataPage _reportDataPage;

    public MyProfileHelper(WebDriverManager webDriverManager, ITestOutputHelper output, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _myProfilePage = new MyProfilePage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _waitHelper = waitHelper;
      _output = output;
      _uiCommon = new UICommonPage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _reportDataPage = new ReportFiltersAndDataPage(_webDriverManager);
    }

    // populate ProfileData struct with text captured from the modal, including the current customer-name displayed at top of page header
    public ProfileData CaptureMyProfileData(string modalName, string role)
    {
      string newCustomerName = _uiCommon.GetAllTextTopHeader();
      string parsedCustomerName = (newCustomerName.Substring(6, (newCustomerName.Length) - 27)).Replace("\r\n", " ");
      _waitHelper.PowerNap("large");

      if (modalName == "Choose Customer" && role != "InternalUser")
      {
        ProfileData capturedData = new ProfileData
        {
          modalTitle = _myProfilePage.CaptureModalTitle(),
          companyName = _myProfilePage.GetChooseCompanyName(),
          allAffiliates = _myProfilePage.GetChooseCompanyAffiliate(),
          customerNameTopHeader = parsedCustomerName
        };
        return capturedData;
      }
      else if (modalName == "Choose Customer" && role == "InternalUser")
      {
        _myProfilePage.WaitChooseCompany2ndSpinnerInVisible();
        ProfileData capturedData2 = new ProfileData
        {
          modalTitle = _myProfilePage.CaptureModalTitle(),
          reportType = _myProfilePage.GetChooseCompanyReportType(),
          companyName = _myProfilePage.GetTextChooseCompanyParent(),
          allAffiliates = _myProfilePage.GetChooseCompanyAffiliate(),
          customerNameTopHeader = parsedCustomerName
        };
        return capturedData2;
      }
      else 
      {
        ProfileData capturedData3 = new ProfileData
        {
          modalTitle = _myProfilePage.CaptureModalTitle(),
          userName = _myProfilePage.GetMyProfileUserName(),
          email = _myProfilePage.GetMyProfileEmailAddress(),
          userRole = _myProfilePage.GetMyProfileUserRole(),
          companyName = _myProfilePage.GetMyProfileCompanyName(),
          jobTitle = _myProfilePage.GetMyProfileJobTitle(),
          phoneNumber = _myProfilePage.GetMyProfilePhoneNumber(),
          customerNameTopHeader = parsedCustomerName
        };
        return capturedData3;
      }
    }

    public IDictionary<string, bool> ValidateMyProfile(ProfileData profileData, string modalName, string testRole)
    {
      List<string> jsonData = new List<string>();
      IDictionary<string, bool> validationDict = new Dictionary<string, bool>();

      if (modalName == "Choose Customer" && testRole != "InternalUser")         // validation from Choose Company modal for non-InternalUsers
      {
        switch (testRole)
        {
          case "Manufacturer":
            jsonData = _dataHelper.GetProfileData("ChooseCustomerMFG");
            break;
          case "ManufacturerBasic":
            jsonData = _dataHelper.GetProfileData("ChooseCustomerMFGbasic");
            break;
          case "Contractor":
            jsonData = _dataHelper.GetProfileData("ChooseCustomerContractor");
            break;
        }
        Regex regx = new Regex(@"\r\n");
        string[] profileAffiliates = regx.Split(profileData.allAffiliates);
        _output.WriteLine(" ~~~ Choose Customer VALIDATION: {0}", profileData.companyName);
        Assert.True(profileData.modalTitle == "My Profile > business Choose a Company");
        validationDict.Add("Affiliate[0]: " + profileAffiliates[0], profileAffiliates[0] == jsonData[1]);
      }
      else if (modalName == "Choose Customer" && testRole == "InternalUser")       // validation from Choose Company modal for InternalUser
      {
        jsonData = _dataHelper.GetProfileData("ChooseCustomerInternalUser");
        Regex regx = new Regex(@"\r\n");
        string[] profileAffiliates = regx.Split(profileData.allAffiliates);
        string[] reportTypes = regx.Split(profileData.reportType);
        Assert.True(profileData.modalTitle == "My Profile > business Choose a Company");
        validationDict.Add("Affiliate[0]: " + profileAffiliates[0], profileAffiliates[0] == jsonData[1]);
        validationDict.Add("ReportType[1]: ", reportTypes[1] == "Internal");
      }
      else                                         // validation for data captured from My Profile modal
      {
        switch (testRole)
        {
          case "Manufacturer":
            jsonData = _dataHelper.GetProfileData("MyProfileMFG");
            break;
          case "ManufacturerBasic":
            jsonData = _dataHelper.GetProfileData("MyProfileMFGbasic");
            break;
          case "InternalUser":
            jsonData = _dataHelper.GetProfileData("MyProfileInternalUser");
            break;
          case "Contractor":
            jsonData = _dataHelper.GetProfileData("MyProfileContractor");
            break;
        }
        _output.WriteLine(" ~~~ My Profile VALIDATION:  email= {0}", profileData.email);
        Assert.True(profileData.modalTitle == "My Profile");  
        validationDict.Add("Firstname Lastname", profileData.userName == jsonData[1]);
        validationDict.Add("Email", profileData.email == jsonData[2]);
        validationDict.Add("User role", profileData.userRole == jsonData[3]);
      }
      validationDict.Add("Company name", profileData.companyName == jsonData[0]);
      return validationDict;
    }

    public string SelectAffiliateCompany(string modalName, string index)
    {
      string affiliateNameFromModal = "";
      _myProfilePage.ClickAffiliateElement();
      if (index == "first")
      {
        _myProfilePage.SelectFirstAffiliateElement();
        affiliateNameFromModal = GetAffiliateNameFromChooseCustomer(0);
      }
      else
      {
        _myProfilePage.SelectSecondAffiliateElement();
        affiliateNameFromModal = GetAffiliateNameFromChooseCustomer(1);
      }
      _myProfilePage.ClickChooseCompanySaveButton();
      if(modalName == "My Profile") _myProfilePage.ClickMyProfileSaveButton();
      _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
      _uiCommon.WaitForDataLoadingModalToClose();
      _reportsPage.WaitForReportsPageTitleToDisplay();
      return affiliateNameFromModal;
    }

    public string SelectUserRoleAffiliateAndSave(string targetUserrole, string affiliateName)    //  INTERNAL users switching Affiliates in Choose Customer 
    {
      _myProfilePage.ClickChooseCompanyReportType();
      if (targetUserrole == "InternalUser")
      {
        _myProfilePage.ClickbyIndexChooseCompanyReportType(0);
        string affiliates = _myProfilePage.GetChooseCompanyAffiliate();
        _myProfilePage.WaitForTrimbleInternalAffiliate();
        _output.WriteLine(" ~~~ targetUserrole= InternalUser");
      }
      else if (targetUserrole == "Manufacturer")
      {
        _myProfilePage.ClickbyIndexChooseCompanyReportType(1);
        _output.WriteLine(" ~~~ targetUserrole= Manufacturer");
        _myProfilePage.ClickChooseCompanyParentCompanyField();
        _myProfilePage.ParentCompanyDropdownSelectNo4();
      }
      else
      {        
        _myProfilePage.ClickbyIndexChooseCompanyReportType(2);
        _myProfilePage.ClickChooseCompanyParentCompanyField();
        _myProfilePage.ParentCompanyDropdownSelectNo4();
        _output.WriteLine(" ~~~ targetUserrole= Contractor");
      }
      _waitHelper.PowerNap("small");
      _myProfilePage.ClickChooseCompanySaveButton();
      _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
      _uiCommon.WaitForDataLoadingModalToClose();
      _reportsPage.WaitForReportsPageTitleToDisplay();
      return GetCustomerNameTopHeader();
    }

    public string SelectContractorAndClose2Modals()                    // INTERNAL users switching to Contractor, closing Choose Customer and MyProfile
    {
      _myProfilePage.ClickbyIndexChooseCompanyReportType(2);
      _myProfilePage.ClickChooseCompanyParentCompanyField();
      _myProfilePage.ParentCompanyDropdownSelectNo4();
      _output.WriteLine("~~~ targetUserrole= Contractor");
      _waitHelper.PowerNap("small");
      _myProfilePage.ClickChooseCompanySaveButton();
      _myProfilePage.ClickMyProfileSaveButton();
      _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
      _uiCommon.WaitForDataLoadingModalToClose();
      _reportsPage.WaitForReportsPageTitleToDisplay();
      return GetCustomerNameTopHeader();
    }

    public string SelectUserRoleAffiliateByTextEntry(string affiliateName)    // INTERNAL users switching Affiliates in Choose Customer 
    {
      _myProfilePage.ClickChooseCompanyReportType();
      _myProfilePage.ClickbyIndexChooseCompanyReportType(1);
      _output.WriteLine("~~~ targetUserrole= Manufacturer");
      _myProfilePage.ParentCompanyDropdownSendText("NIBCO");
      _myProfilePage.ClickChooseCompanySaveButton();
      _uiCommon.WaitForDataLoadingModalToBeVisible("Loading data...");
      _uiCommon.WaitForDataLoadingModalToClose();
      _reportsPage.WaitForReportsPageTitleToDisplay();

      return GetCustomerNameTopHeader();
    }

      public string GetCustomerNameTopHeader()
    {
      string newCustomerName = _uiCommon.GetAllTextTopHeader();
      return (newCustomerName.Substring(6, (newCustomerName.Length) - 27)).Replace("\r\n", " ");
    }

    public string GetAffiliateNameFromChooseCustomer(int affiliateIndex)
    {
      string affiliates = _myProfilePage.GetChooseCompanyAffiliate();
      Regex regx = new Regex(@"\r\n");
      string[] profileAffiliates = regx.Split(affiliates);
      return profileAffiliates[affiliateIndex];
    }

    public ProfileData CaptureModalDataAndSelectAffiliate(string modalName, string role)
    {
      _myProfilePage.WaitAffiliateElementIsVisible();
      ProfileData pData = CaptureMyProfileData("Choose Customer", role);      // only data from Choose Customer modal needs to be checked for this test
      pData.selectedAffiliate = SelectAffiliateCompany(modalName, "second");
      return pData;
    }

    public bool SwitchBackToParent(ProfileData profile)
    {
      bool switchBackIsSuccess = false;
      if (profile.userRole == "InternalUser")
      {
        _uiCommon.OpenChooseCustomerModalTopHeader();
        _myProfilePage.WaitChooseCompany2ndSpinnerInVisible();
        SelectUserRoleAffiliateAndSave("InternalUser", "Internal");
        _waitHelper.PowerNap("small");
      }
      else
      {
        _uiCommon.OpenChooseCustomerModalTopHeader();
        string affiliateNameFromModal = SelectAffiliateCompany("Choose Customer", "first");
        _output.WriteLine(" ~~~~~ Resetting back to parent customer");
      }
      switchBackIsSuccess = profile.companyName == GetCustomerNameTopHeader();
      return switchBackIsSuccess;
    }
  }
}
