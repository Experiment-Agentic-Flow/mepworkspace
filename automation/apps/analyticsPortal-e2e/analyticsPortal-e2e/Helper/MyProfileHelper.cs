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

    public MyProfileHelper(WebDriverManager webDriverManager, ITestOutputHelper output, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _myProfilePage = new MyProfilePage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _waitHelper = waitHelper;
      _output = output;
      _uiCommon = new UICommonPage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
    }

    public ProfileData CaptureMyProfileData(string modalName, string role)   // populate ProfileData struct with text captured from the modal, also the customer-name at top of page header
    {
      string newCustomerName = _uiCommon.GetAllTextTopHeader();
      string parsedCustomerName2 = (newCustomerName.Substring(6, (newCustomerName.Length) - 27)).Replace("\r\n", " ");
      _waitHelper.PowerNap("large");

      if (modalName == "Choose Customer")
      {
        ProfileData capturedData = new ProfileData
        {
          modalTitle = _myProfilePage.CaptureModalTitle(),
          companyName = _myProfilePage.GetChooseCompanyName(),
          affiliates = _myProfilePage.GetChooseCompanyAffiliate(),
          customerNameTopHeader = parsedCustomerName2
        };
        return capturedData;
      }
      else 
      {
        ProfileData capturedData2 = new ProfileData
        {
          modalTitle = _myProfilePage.CaptureModalTitle(),
          userName = _myProfilePage.GetMyProfileUserName(),
          email = _myProfilePage.GetMyProfileEmailAddress(),
          userRole = _myProfilePage.GetMyProfileUserRole(),
          companyName = _myProfilePage.GetMyProfileCompanyName(),
          jobTitle = _myProfilePage.GetMyProfileJobTitle(),
          phoneNumber = _myProfilePage.GetMyProfilePhoneNumber()
        };
        return capturedData2;
      }
    }

    public IDictionary<string, bool> ValidateMyProfile(ProfileData profileData, string modalName, string testRole)
    {
      List<string> jsonData = new List<string>();
      IDictionary<string, bool> validationDict = new Dictionary<string, bool>();

      if (modalName == "Choose Customer")               // validation for data captured from Choose Company modal
      {
        switch (testRole)
        {
          case "Manufacturer":
            jsonData = _dataHelper.GetProfileData("ChooseCustomerMFG");
            break;
          case "ManufacturerBasic":
            jsonData = _dataHelper.GetProfileData("ChooseCustomerMFGbasic");
            break;
        }

        Regex regx = new Regex(@"\r\n");
        string[] profileAffiliates = regx.Split(profileData.affiliates);
        _output.WriteLine(" ~~~ Choose Customer VALIDATION: {0}", profileData.companyName);
        Assert.True(profileData.modalTitle == "My Profile > business Choose a Company");
        validationDict.Add("Affiliate[0]: " + profileAffiliates[0], profileAffiliates[0] == jsonData[1]);
        validationDict.Add("Affiliate[1]: " + profileAffiliates[1], profileAffiliates[1] == jsonData[2]);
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

    public string SelectSecondAffiliate(string modalName)
    {
      SelectAffiliateCompanyByIndex("second");
      string nameCheck = GetAffiliateNameFromChooseCustomer(1);
      _myProfilePage.ClickChooseCompanySaveButton();
      if(modalName == "My Profile") _myProfilePage.ClickMyProfileSaveButton();
      _reportsPage.WaitForLoadingDataModalToBeVisible();
      _reportsPage.WaitForLoadingDataModalToClose();
      _reportsPage.WaitForReportsPageTitleToDisplay();
      return nameCheck;
    }

    public void SelectAffiliateCompanyByIndex(string affiliateIndex)
    {
      _myProfilePage.ClickAffiliateElement();
      if(affiliateIndex == "first") _myProfilePage.SelectFirstAffiliateElement();
      else _myProfilePage.SelectSecondAffiliateElement();
      _waitHelper.PowerNap("small");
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
  }
}
