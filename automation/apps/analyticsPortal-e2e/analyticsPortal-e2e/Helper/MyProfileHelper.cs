using analyticsPortal_e2e.Pages;
using analyticsPortal_e2e.Steps;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections.Generic;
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

    public MyProfileHelper(WebDriverManager webDriverManager, ITestOutputHelper output, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _myProfilePage = new MyProfilePage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _waitHelper = waitHelper;
      _output = output;
    }

    public ProfileData CaptureMyProfileData(string modalName, string role)   // populate ProfileData struct from text and data-values captured from the modal
    {
      //_myProfilePage.WaitMyProfileAffiliateControl();      // if (role == "InternalUser")
      //_waitHelper.PowerNap("large");

      if (modalName == "Choose Customer")
      {
        ProfileData capturedData = new ProfileData
        {
          modalTitle = _myProfilePage.CaptureModalTitle(),
          companyName = _myProfilePage.GetChooseCompanyName(),
          affiliates = _myProfilePage.GetChooseCompanyAffiliate()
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

    public IDictionary<string, bool> ValidateMyProfile(ProfileData myProfileData)
    {
      bool summaryStatsResult = true;
      bool gridResult = true;
      int numberBlankValuesSummaryStats = 0;


      IDictionary<string, bool> validationDict = new Dictionary<string, bool>();
      return validationDict;

    }
  }
}
